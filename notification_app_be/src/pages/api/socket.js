import { withRequestLogger } from '@/middleware/logger';
import { sendError, sendSuccess } from '@/utils/response';
import { ensureSocketServer } from '@/websocket/socket';

const handler = (req, res) => {
  if (req.method !== 'GET') {
    return sendError(res, {
      statusCode: 405,
      message: 'Method Not Allowed',
    });
  }

  ensureSocketServer(res);

  return sendSuccess(res, {
    message: 'Socket server initialized',
  });
};

export default withRequestLogger(handler);
