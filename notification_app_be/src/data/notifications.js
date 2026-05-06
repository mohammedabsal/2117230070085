import fs from 'fs';
import path from 'path';

const notificationTypePriority = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

const defaultNotificationApiUrl = 'http://20.207.122.201/evaluation-service/notifications';

// Fallback bearer token provided by user; env vars take precedence.
const DEFAULT_BEARER_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJtb2hhbW1lZGFic2FsOTk0M0BnbWFpbC5jb20iLCJleHAiOjE3NzgwNDk0NzgsImlhdCI6MTc3ODA0ODU3OCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6ImRhZWJlZDFhLWJhMjYtNGEyYy05YTJhLTQ4ODliYjE2OTU3ZSIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6Im1vaGFtbWVkIGFic2FsIHMiLCJzdWIiOiJmZjU2NmEwZS0yMmNiLTQxZmYtYjM0MC0zNjNjNWU4OWJlZTUifSwiZW1haWwiOiJtb2hhbW1lZGFic2FsOTk0M0BnbWFpbC5jb20iLCJuYW1lIjoibW9oYW1tZWQgYWJzYWwgcyIsInJvbGxObyI6IjIxMTcyMzAwNzAwODUiLCJhY2Nlc3NDb2RlIjoiQlRDRHFUIiwiY2xpZW50SUQiOiJmZjU2NmEwZS0yMmNiLTQxZmYtYjM0MC0zNjNjNWU4OWJlZTUiLCJjbGllbnRTZWNyZXQiOiJHdU54UXBTYWNod21WTlFIIn0.YDyd8myP4CPfPTTslN77LLNlXRKQIB_jGuuLjWpmQkg';

const readNotificationIds = new Set();
const deletedNotificationIds = new Set();

let cachedAccessToken;

const cloneNotification = (notification) => ({
  ...notification,
  studentIds: [...notification.studentIds],
});

const getApiUrl = () => process.env.NOTIFICATION_API_URL || defaultNotificationApiUrl;

const extractTokenFromCredentialsFile = () => {
  const candidatePaths = [
    path.resolve(process.cwd(), 'credentials.txt'),
    path.resolve(process.cwd(), '..', 'credentials.txt'),
  ];

  for (const candidatePath of candidatePaths) {
    if (!fs.existsSync(candidatePath)) {
      continue;
    }

    const fileContent = fs.readFileSync(candidatePath, 'utf8');
    const tokenMatch = fileContent.match(/"access_token"\s*:\s*"([^"]+)"/);

    if (tokenMatch) {
      return tokenMatch[1];
    }
  }

  return '';
};

const getAccessToken = () => {
  if (typeof cachedAccessToken !== 'undefined') {
    return cachedAccessToken;
  }

  cachedAccessToken =
    process.env.NOTIFICATION_API_TOKEN ||
    process.env.NOTIFICATION_API_BEARER_TOKEN ||
    DEFAULT_BEARER_TOKEN ||
    extractTokenFromCredentialsFile();

  return cachedAccessToken;
};

const normalizeTimestamp = (timestamp) => {
  if (!timestamp) {
    return '';
  }

  const value = String(timestamp).trim();
  return value.includes('T') ? value : value.replace(' ', 'T');
};

const toSortableDate = (timestamp) => {
  const parsed = Date.parse(normalizeTimestamp(timestamp));
  return Number.isNaN(parsed) ? 0 : parsed;
};

const normalizeType = (type) => (typeof type === 'string' ? type.trim() : '');

const normalizeReadStatus = (readStatus) => {
  if (typeof readStatus === 'boolean') {
    return readStatus;
  }

  if (typeof readStatus === 'string') {
    const lowered = readStatus.trim().toLowerCase();

    if (['true', 'read', '1'].includes(lowered)) {
      return true;
    }

    if (['false', 'unread', '0'].includes(lowered)) {
      return false;
    }
  }

  return undefined;
};

const applyLocalState = (notification) => ({
  ...notification,
  read: readNotificationIds.has(notification.id) ? true : notification.read,
});

const mapRemoteNotification = (notification) => {
  if (!notification || typeof notification !== 'object') {
    return null;
  }

  const id = notification.ID ?? notification.id;
  const type = notification.Type ?? notification.type;
  const message = notification.Message ?? notification.message;
  const timestamp = notification.Timestamp ?? notification.timestamp ?? notification.createdAt;

  if (!id || !type || !message) {
    return null;
  }

  const normalizedId = String(id);

  return applyLocalState({
    id: normalizedId,
    studentIds: [],
    type: String(type),
    message: String(message),
    read: false,
    createdAt: String(timestamp || ''),
    updatedAt: String(timestamp || ''),
  });
};

const fetchRemoteNotifications = async () => {
  const headers = {
    Accept: 'application/json',
  };

  const accessToken = getAccessToken();

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(getApiUrl(), { headers });

  if (!response.ok) {
    throw new Error(`Failed to fetch notifications (${response.status})`);
  }

  const payload = await response.json().catch(() => null);
  const notifications = Array.isArray(payload?.notifications)
    ? payload.notifications
    : Array.isArray(payload)
      ? payload
      : [];

  return notifications
    .map(mapRemoteNotification)
    .filter((notification) => notification && !deletedNotificationIds.has(notification.id));
};

const sortNotificationsNewestFirst = (left, right) =>
  toSortableDate(right.createdAt) - toSortableDate(left.createdAt);

export const listAllNotifications = async () => {
  const notifications = await fetchRemoteNotifications();

  return notifications.slice().sort(sortNotificationsNewestFirst).map(cloneNotification);
};

export const listNotifications = async ({ page = 1, limit = 10, type, readStatus } = {}) => {
  const normalizedPage = Math.max(1, Number.parseInt(page, 10) || 1);
  const normalizedLimit = Math.min(1000, Math.max(1, Number.parseInt(limit, 10) || 10));
  const normalizedType = normalizeType(type);
  const normalizedReadStatus = normalizeReadStatus(readStatus);

  const allNotifications = await fetchRemoteNotifications();
  let filteredNotifications = allNotifications.slice();

  if (normalizedType) {
    filteredNotifications = filteredNotifications.filter(
      (notification) => notification.type.toLowerCase() === normalizedType.toLowerCase(),
    );
  }

  if (typeof normalizedReadStatus === 'boolean') {
    filteredNotifications = filteredNotifications.filter(
      (notification) => notification.read === normalizedReadStatus,
    );
  }

  filteredNotifications.sort(sortNotificationsNewestFirst);

  const total = filteredNotifications.length;
  const startIndex = (normalizedPage - 1) * normalizedLimit;
  const pagedNotifications = filteredNotifications
    .slice(startIndex, startIndex + normalizedLimit)
    .map(cloneNotification);

  return {
    page: normalizedPage,
    limit: normalizedLimit,
    total,
    unreadTotal: allNotifications.filter((notification) => !notification.read).length,
    data: pagedNotifications,
  };
};

export const getNotificationById = async (id) => {
  const notification = (await fetchRemoteNotifications()).find((item) => item.id === id);
  return notification ? cloneNotification(notification) : null;
};

export const createNotification = () => null;

export const markNotificationAsRead = async (id) => {
  const notification = await getNotificationById(id);

  if (!notification) {
    return null;
  }

  readNotificationIds.add(String(id));

  return {
    ...notification,
    read: true,
    updatedAt: new Date().toISOString(),
  };
};

export const markAllNotificationsAsRead = async () => {
  const notifications = await fetchRemoteNotifications();
  const timestamp = new Date().toISOString();
  let updatedCount = 0;

  notifications.forEach((notification) => {
    if (!notification.read) {
      updatedCount += 1;
    }

    readNotificationIds.add(notification.id);
  });

  return {
    updatedCount,
    data: notifications
      .map((notification) => ({
        ...notification,
        read: true,
        updatedAt: timestamp,
      }))
      .sort(sortNotificationsNewestFirst)
      .map(cloneNotification),
  };
};

export const deleteNotificationById = async (id) => {
  const existingNotification = await getNotificationById(id);

  if (!existingNotification) {
    return null;
  }

  deletedNotificationIds.add(String(id));

  return cloneNotification(existingNotification);
};

export const getPriorityRank = (type) => notificationTypePriority[type] || 0;
