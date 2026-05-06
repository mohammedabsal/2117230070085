import { deleteNotificationById, getNotificationById } from '@/data/notifications';
import { withRequestLogger } from '@/middleware/logger';
import { sendError, sendSuccess } from '@/utils/response';

const handler = async (req, res) => {
  const { id } = req.query;

  if (req.method === 'GET') {
    const notification = await getNotificationById(id);

    if (!notification) {
      return sendError(res, {
        statusCode: 404,
        message: 'Notification not found',
      });
    }

    return sendSuccess(res, {
      data: notification,
    });
  }

  if (req.method === 'DELETE') {
    const deletedNotification = await deleteNotificationById(id);

    if (!deletedNotification) {
      return sendError(res, {
        statusCode: 404,
        message: 'Notification not found',
      });
    }

    return sendSuccess(res, {
      message: 'Notification deleted',
      data: deletedNotification,
    });
  }

  return sendError(res, {
    statusCode: 405,
    message: 'Method Not Allowed',
  });
};

export default withRequestLogger(handler);
