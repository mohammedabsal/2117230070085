import { markNotificationAsRead } from '@/data/notifications';
import { withRequestLogger } from '@/middleware/logger';
import { sendError, sendSuccess } from '@/utils/response';

const handler = async (req, res) => {
  const { id } = req.query;

  if (req.method !== 'PATCH') {
    return sendError(res, {
      statusCode: 405,
      message: 'Method Not Allowed',
    });
  }

  const notification = await markNotificationAsRead(id);

  if (!notification) {
    return sendError(res, {
      statusCode: 404,
      message: 'Notification not found',
    });
  }

  return sendSuccess(res, {
    message: 'Notification marked as read',
    data: notification,
  });
};

export default withRequestLogger(handler);
