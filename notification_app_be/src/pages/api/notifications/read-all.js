import { markAllNotificationsAsRead } from '@/data/notifications';
import { withRequestLogger } from '@/middleware/logger';
import { sendError, sendSuccess } from '@/utils/response';

const handler = async (req, res) => {
  if (req.method !== 'PATCH') {
    return sendError(res, {
      statusCode: 405,
      message: 'Method Not Allowed',
    });
  }

  const result = await markAllNotificationsAsRead();

  return sendSuccess(res, {
    message: 'All notifications marked as read',
    data: result.data,
    updatedCount: result.updatedCount,
  });
};

export default withRequestLogger(handler);
