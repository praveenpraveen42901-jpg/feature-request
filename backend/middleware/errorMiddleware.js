const ApiError = require('../utils/ApiError');

function notFoundHandler(req, _res, next) {
  next(new ApiError(404, 'NOT_FOUND', `Route ${req.originalUrl} not found`));
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || undefined;

  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'Invalid resource identifier';
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    const firstError = Object.values(err.errors || {})[0];
    message = firstError?.message || 'Validation failed';
  } else if (err.code === 11000) {
    statusCode = 409;
    const keyPattern = err.keyPattern || {};
    if (keyPattern.normalizedTitle) {
      code = 'DUPLICATE_TITLE';
      message = 'A feature request with this title already exists.';
    } else if (keyPattern.email) {
      code = 'DUPLICATE_EMAIL';
      message = 'An account with this email already exists.';
    } else {
      code = 'DUPLICATE_RESOURCE';
      message = 'Resource already exists.';
    }
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request payload exceeds allowed size limit.';
  }

  if (process.env.NODE_ENV !== 'test' && statusCode >= 500) {
    console.error('[ERROR]', err.message);
  }

  const response = {
    success: false,
    code,
    message,
  };

  if (details && process.env.NODE_ENV !== 'production') {
    response.details = details;
  }

  res.status(statusCode).json(response);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
