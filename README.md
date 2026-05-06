# Campus Notification Platform

Production-style Next.js implementation for campus notifications with REST APIs, socket.io updates, Material UI pages, and custom logging middleware.

## Apps

- `notification_app_be/` - backend API service on port 3001
- `notification_app_fe/` - frontend app on port 3000

## Run Locally

1. Start the backend from `notification_app_be/`.
2. Start the frontend from `notification_app_fe/`.
3. Open `http://localhost:3000`.

## Frontend Environment

Copy `notification_app_fe/.env.local.example` to `.env.local` and keep the defaults unless you change the backend port.

## API Highlights

- Pagination and filtering by type/read state
- Mark single notification as read
- Mark all notifications as read
- Delete notification
- Real-time socket emission for newly created notifications
