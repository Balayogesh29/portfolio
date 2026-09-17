// ============================================================
// ROUTE: GET /api/health
// Health check endpoint — returns server status, uptime, and
// environment info. Useful for deployment monitoring.
// ============================================================

'use strict';

const express = require('express');
const path    = require('path');
const fs      = require('fs');

const router = express.Router();

const DATA_FILE = path.join(__dirname, '..', 'data', 'messages.json');

// GET /api/health
router.get('/', (req, res) => {
  // Count messages if file exists
  let messageCount = 0;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const messages = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      messageCount = messages.length;
    }
  } catch { /* ignore */ }

  const uptimeSeconds = process.uptime();
  const hours   = Math.floor(uptimeSeconds / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeSeconds % 60);

  res.json({
    success:     true,
    status:      'OK',
    app:         'Balayogesh V Portfolio API',
    version:     '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    uptime:      `${hours}h ${minutes}m ${seconds}s`,
    timestamp:   new Date().toISOString(),
    node:        process.version,
    memory: {
      heapUsed:  `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
      heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)} MB`,
    },
    stats: {
      totalMessages: messageCount,
    },
    endpoints: {
      health:   'GET  /api/health',
      contact:  'POST /api/contact',
      count:    'GET  /api/contact/count',
      messages: 'GET  /api/messages',
      message:  'GET  /api/messages/:id',
      delete:   'DELETE /api/messages/:id',
      markRead: 'PATCH  /api/messages/:id/read',
    },
  });
});

module.exports = router;
