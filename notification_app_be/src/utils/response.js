export const sendSuccess = (res, { statusCode = 200, message = 'Success', data = null, ...meta } = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...meta,
    data,
  });
};

export const sendError = (
  res,
  { statusCode = 500, message = 'Internal Server Error', error = null, details = null } = {},
) => {
  const payload = {
    success: false,
    message,
  };

  if (error) {
    payload.error = error;
  }

  if (details) {
    payload.details = details;
  }

  return res.status(statusCode).json(payload);
};
