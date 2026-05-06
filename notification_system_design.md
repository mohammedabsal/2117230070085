# Campus Notification Platform Design

## Stage 1

The notification platform supports five core user actions:

1. Fetch notifications with pagination and filters.
2. Fetch a single notification by ID.
3. Create notifications for one or more students.
4. Mark one notification as read or mark all as read.
5. Delete a notification.

### REST Endpoints

Base URL: `http://localhost:3001`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/notifications` | List notifications with `page`, `limit`, `type`, and `read` query parameters. |
| `GET` | `/api/notifications/:id` | Fetch a single notification by ID. |
| `POST` | `/api/notifications` | Create a notification and broadcast it to connected clients. |
| `PATCH` | `/api/notifications/:id/read` | Mark one notification as read. |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read. |
| `DELETE` | `/api/notifications/:id` | Delete a notification. |

### Common Headers

Request headers:

- `Accept: application/json`
- `Content-Type: application/json` for mutation requests

Response headers:

- `Content-Type: application/json; charset=utf-8`

### JSON Contracts

List response:

```json
{
	"success": true,
	"message": "Success",
	"page": 1,
	"limit": 10,
	"total": 12,
	"unreadTotal": 7,
	"data": []
}
```

Single record shape:

```json
{
	"id": "notif-1001",
	"studentIds": [1042, 1043],
	"type": "Placement",
	"message": "Amazon hiring drive is open for eligible final-year students.",
	"read": false,
	"createdAt": "2026-04-22T17:51:30.000Z",
	"updatedAt": "2026-04-22T17:51:30.000Z"
}
```

Create request:

```json
{
	"studentIds": [1042, 1046],
	"type": "Placement",
	"message": "Microsoft pre-placement talk has been scheduled for tomorrow."
}
```

Create response returns `201` and the created notification in `data`.

### Realtime Mechanism

New notifications are emitted over socket.io as `notification:new` after a successful `POST /api/notifications`. The frontend listens for this event and refreshes the visible list so the UI stays in sync without a manual reload.

## Stage 2

For persistent storage, PostgreSQL is the best fit for this workload.

### Why PostgreSQL

- Notifications have a clear relational model: students, notification rows, read state, and target audience.
- The platform needs transactional updates for create/read/delete flows.
- Query patterns are predictable and index-friendly.
- JSON columns can be added later if the payload grows without abandoning relational integrity.

### Suggested Schema

```sql
CREATE TABLE notifications (
	id UUID PRIMARY KEY,
	student_id BIGINT NOT NULL,
	type VARCHAR(20) NOT NULL CHECK (type IN ('Placement', 'Result', 'Event')),
	message TEXT NOT NULL,
	is_read BOOLEAN NOT NULL DEFAULT FALSE,
	created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
	updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE notification_targets (
	notification_id UUID NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
	student_id BIGINT NOT NULL,
	PRIMARY KEY (notification_id, student_id)
);

CREATE INDEX idx_notifications_student_read_created
	ON notifications (student_id, is_read, created_at DESC);

CREATE INDEX idx_notifications_type_created
	ON notifications (type, created_at DESC);
```

If the platform stores one notification per recipient, the `student_id` column is enough. If a single notification fans out to many students, the `notification_targets` table keeps the model normalized.

### Query Examples

Fetch unread notifications for one student:

```sql
SELECT id, type, message, is_read, created_at
FROM notifications
WHERE student_id = $1 AND is_read = FALSE
ORDER BY created_at DESC
LIMIT $2 OFFSET $3;
```

Mark one notification as read:

```sql
UPDATE notifications
SET is_read = TRUE, updated_at = NOW()
WHERE id = $1 AND student_id = $2;
```

List notifications by type:

```sql
SELECT id, student_id, type, message, is_read, created_at
FROM notifications
WHERE student_id = $1 AND type = $2
ORDER BY created_at DESC;
```

### Scaling Concerns

As volume grows, the main risks are slow scans on unread queries, increasing write cost during fan-out, and contention on hot student inboxes. Partitioning by `student_id` or time, adding covering indexes, and moving bulk fan-out to a background worker are the first fixes.

## Stage 3

The query shown in the prompt is directionally correct but incomplete for production use:

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

### Why It Is Slow

- It scans many rows if there is no useful composite index.
- `SELECT *` reads columns that the UI may not need.
- Ordering by `createdAt ASC` is unusual for an inbox, where newest items are normally read first.
- If the table contains millions of rows and only a small subset belongs to one student, the access path still matters.

### Better Index Strategy

Do not add an index on every column. That increases write cost, storage cost, and planner complexity without guaranteeing better performance.

Use targeted indexes based on actual access paths:

```sql
CREATE INDEX idx_notifications_student_unread_created
	ON notifications (student_id, is_read, created_at DESC);

CREATE INDEX idx_notifications_student_type_created
	ON notifications (student_id, type, created_at DESC);
```

### Improved Query

```sql
SELECT id, type, message, created_at
FROM notifications
WHERE student_id = 1042 AND is_read = FALSE
ORDER BY created_at DESC
LIMIT 50;
```

### Placement Notifications in the Last 7 Days

```sql
SELECT DISTINCT student_id
FROM notifications
WHERE type = 'Placement'
	AND created_at >= NOW() - INTERVAL '7 days';
```

If the system stores notification targets in a separate table, the equivalent join is:

```sql
SELECT DISTINCT nt.student_id
FROM notifications n
JOIN notification_targets nt ON nt.notification_id = n.id
WHERE n.type = 'Placement'
	AND n.created_at >= NOW() - INTERVAL '7 days';
```

## Stage 4

The main performance issue is repeated fetching of inbox data on every page load for every student. That pattern pushes too much read traffic to the database and makes the UI depend on a slow path for ordinary navigation.

### Recommended Approach

Use a layered strategy:

1. Add a read-through cache for per-student inbox summaries and unread counts.
2. Keep the canonical data in the database.
3. Push new notifications through sockets or a queue so the UI can refresh incrementally.
4. Paginate and filter aggressively instead of loading everything.

### Tradeoffs

- Cache improves read latency but introduces invalidation complexity.
- Background jobs reduce user-facing latency but add eventual consistency.
- Pagination keeps responses small but requires stateful page navigation.
- Materialized views or precomputed inbox tables can be fast, but they need refresh logic.

### Practical Recommendation

For this platform, I would cache unread counts and the latest inbox page, invalidate on write, and use socket-driven refresh for newly created notifications. That gives a good balance of freshness, simplicity, and performance.

## Stage 5

The original pseudo-code performs email, database insert, and app push in a single loop. That is not reliable because one failure can interrupt the rest, and the whole process becomes slow under load.

### Problems With the Naive Flow

- The work is synchronous and sequential.
- A single failed email blocks later students.
- Partial completion creates inconsistent state.
- Retries are hard to manage.

### Revised Flow

Persist the notification first, then hand delivery off to background workers.

```text
function notify_all(student_ids, message):
		notification_id = save_notification_to_db(message)
		enqueue_delivery_job(notification_id, student_ids)
		return notification_id

worker process_delivery_job(job):
		for student_id in job.student_ids:
				send_email(student_id, job.notification_id)
				push_to_app(student_id, job.notification_id)
				record_delivery_status(student_id, job.notification_id)
```

### Why This Is Better

- The notification is durable before any delivery starts.
- Delivery can be retried per student.
- Slow providers do not block the API request.
- The worker can be scaled independently.

### Transaction Boundary

Saving the notification and enqueueing the job should be atomic from the API perspective. Sending email and app pushes should happen after commit, not inside the main request transaction.

## Stage 6

The priority inbox is implemented as a top-10 selection problem. Priority order is:

1. Placement
2. Result
3. Event

Recency is the tiebreaker inside each priority level.

### Code Strategy

Use a min heap of size `k` so the inbox can be maintained in `O(n log k)` time rather than sorting the full dataset.

```javascript
const priorityOrder = {
	Placement: 3,
	Result: 2,
	Event: 1,
};

const comparePriority = (left, right) => {
	const leftPriority = priorityOrder[left.type] || 0;
	const rightPriority = priorityOrder[right.type] || 0;

	if (leftPriority !== rightPriority) {
		return leftPriority - rightPriority;
	}

	const timeDifference = new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();

	if (timeDifference !== 0) {
		return timeDifference;
	}

	return String(left.id).localeCompare(String(right.id));
};
```

### Maintaining Top 10 Efficiently

When a new notification arrives:

1. Compute its priority score.
2. Compare it with the heap root.
3. Replace the root only if the new notification is more important.

This keeps memory bounded and avoids re-sorting the whole inbox on every update.

### Behavior Notes

- Unread notifications are typically the only items that should appear in the priority inbox.
- If two notifications have the same type and timestamp, use ID as a deterministic tie-breaker.
- The frontend can refresh the priority inbox after socket events or manual reloads.

## Stage 7

The frontend is a React/Next.js application using Material UI, which matches the UI requirement and keeps the layout production-friendly.

### Pages

- The main inbox page shows paginated notifications, filters, unread totals, and realtime status.
- The priority page shows the top 10 ranked notifications.

### UX Approach

- Use a strong hero section to make the page feel intentional.
- Show unread count, socket connection state, and mark-all actions prominently.
- Keep the notification card layout consistent for scanability.
- Use filters for type, read status, and page size so the list stays manageable.

### Distinguishing New and Viewed Notifications

Viewed notifications are marked in the UI after the user triggers the read action or refreshes from server state. The source of truth should remain the backend `read` field, while the frontend can emphasize unread items with stronger contrast, badges, or chip treatment.

### Realtime Update Flow

1. The frontend opens a socket.io client connection to the backend.
2. The backend emits `notification:new` after creation.
3. The inbox page listens for the event and refreshes the current page.
4. The list stays current without requiring a full page reload.

### API Parameters Used by the UI

The list endpoint consumes:

- `page`
- `limit`
- `type`
- `read`

This is enough to support inbox browsing, filtering, and pagination without overfetching.

## Runtime Ports

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3001`

The frontend is the primary user-facing app and should run on port 3000.
