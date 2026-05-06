const writeLog = (entry) => {
  process.stdout.write(`${JSON.stringify(entry)}\n`);
};

const getRoutePath = (req) => {
  const url = req.url || '/';
  return url.split('?')[0];
};

export const logApiFailure = ({ method, route, statusCode, error }) => {
  writeLog({
    timestamp: new Date().toISOString(),
    scope: 'api',
    level: 'error',
    method,
    route,
    statusCode,
    message: error?.message || 'Unknown API failure',
  });
};

export const logSocketEvent = ({ event, socketId, payload, level = 'info' }) => {
  writeLog({
    timestamp: new Date().toISOString(),
    scope: 'socket',
    level,
    event,
    socketId,
    payload,
  });
};

export const withRequestLogger = (handler) => {
  return async function requestLogger(req, res) {
    const startedAt = Date.now();
    const route = getRoutePath(req);

    res.once('finish', () => {
      writeLog({
        timestamp: new Date().toISOString(),
        scope: 'api',
        level: res.statusCode >= 400 ? 'warn' : 'info',
        method: req.method,
        route,
        statusCode: res.statusCode,
        durationMs: Date.now() - startedAt,
      });
    });

    try {
      return await handler(req, res);
    } catch (error) {
      logApiFailure({
        method: req.method,
        route,
        statusCode: 500,
        error,
      });

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: 'Internal Server Error',
        });
      }

      return undefined;
    }
  };
};
