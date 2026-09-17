// ============================================================
// MIDDLEWARE: Global Error Handler
// Catches all errors passed via next(err) and returns a
// consistent JSON error response.
// ============================================================

'use strict';

function errorHandler(err, req, res, next) {  // eslint-disable-line no-unused-vars
  const isDev = process.env.NODE_ENV !== 'production';

  // Log to console in dev
  if (isDev) {
    console.error('\n[ERROR]', err.stack || err.message);
  } else {
    console.error('[ERROR]', err.message);
  }

  // Determine status code
  const statusCode = err.statusCode || err.status || 500;

  // Build response
  const response = {
    success: false,
    message: statusCode === 500
      ? 'An internal server error occurred. Please try again later.'
      : err.message,
  };

  // Include stack trace only in development
  if (isDev && statusCode === 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
