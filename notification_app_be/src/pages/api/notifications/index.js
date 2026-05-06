import { listNotifications } from '@/data/notifications';
import { withRequestLogger } from '@/middleware/logger';
import { sendError, sendSuccess } from '@/utils/response';

const handler = async (req, res) => {
  if (req.method === 'GET') {
    const { page, limit, type, read, status } = req.query;
    const result = await listNotifications({
      page,
      limit,
      type,
      readStatus: typeof read !== 'undefined' ? read : status,
    });

    return sendSuccess(res, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      unreadTotal: result.unreadTotal,
      data: result.data,
    });
  }

  if (req.method === 'POST') {
    return sendError(res, {
      statusCode: 405,
      message: 'Notification source is read-only',
    });
  }

  return sendError(res, {
    statusCode: 405,
    message: 'Method Not Allowed',
  });
};

export default withRequestLogger(handler);
