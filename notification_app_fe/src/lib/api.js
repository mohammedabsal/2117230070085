export const buildBaseUrl = () => process.env.NEXT_PUBLIC_API_BASE_URL || '';

const buildUrl = (path, query = {}) => {
  const baseUrl = buildBaseUrl().replace(/\/$/, '');
  const searchParams = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (typeof value !== 'undefined' && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });

  const urlPath = searchParams.toString() ? `${path}?${searchParams.toString()}` : path;

  return baseUrl ? `${baseUrl}${urlPath}` : urlPath;
};

const parseJson = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

const request = async (path, { method = 'GET', query, body } = {}) => {
  const response = await fetch(buildUrl(path, query), {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await parseJson(response);

  if (!response.ok || payload?.success === false) {
    throw new Error(payload?.message || 'Unable to complete the request');
  }

  return payload;
};

export const notificationsApi = {
  list: ({ page, limit, type, read } = {}) =>
    request('/api/notifications', {
      query: {
        page,
        limit,
        type,
        read,
      },
    }),
  getById: (id) => request(`/api/notifications/${id}`),
  create: (body) => request('/api/notifications', { method: 'POST', body }),
  markAsRead: (id) => request(`/api/notifications/${id}/read`, { method: 'PATCH' }),
  markAllAsRead: () => request('/api/notifications/read-all', { method: 'PATCH' }),
  remove: (id) => request(`/api/notifications/${id}`, { method: 'DELETE' }),
};

export const apiBaseUrl = buildBaseUrl();
