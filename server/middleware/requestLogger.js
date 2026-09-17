// ============================================================
// MIDDLEWARE: Request Logger
// Logs incoming API requests with timestamp, method, path,
// and IP. Only logs /api/* routes to avoid noise.
// ============================================================

'use strict';

function requestLogger(req, res, next) {
  if (req.path.startsWith('/api')) {
    const now = new Date().toISOString();
    const ip  = req.ip || req.connection.remoteAddress || 'unknown';
    console.log(`[${now}] ${req.method.padEnd(6)} ${req.path.padEnd(30)} | IP: ${ip}`);
  }
  next();
}

module.exports = requestLogger;
