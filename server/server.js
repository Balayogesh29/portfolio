// ============================================================
// BALAYOGESH V — PORTFOLIO SERVER
// Entry Point: server/server.js
// ============================================================

'use strict';

const path    = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const helmet  = require('helmet');
const cors    = require('cors');
const morgan  = require('morgan');
const rateLimit = require('express-rate-limit');

const contactRouter  = require('./routes/contact');
const messagesRouter = require('./routes/messages');
const healthRouter   = require('./routes/health');
const errorHandler   = require('./middleware/errorHandler');
const requestLogger  = require('./middleware/requestLogger');

const app  = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// SECURITY MIDDLEWARE
// ============================================================

// Helmet sets secure HTTP headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc:  ["'self'"],
        scriptSrc:   ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
        styleSrc:    ["'self'", "'unsafe-inline'", 'fonts.googleapis.com', 'fonts.gstatic.com'],
        fontSrc:     ["'self'", 'fonts.googleapis.com', 'fonts.gstatic.com'],
        imgSrc:      ["'self'", 'data:'],
        connectSrc:  ["'self'"],
      },
    },
  })
);

// CORS — allow frontend to talk to the API
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.SITE_URL
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods:  ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ============================================================
// GENERAL RATE LIMITER (all routes)
// ============================================================
const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max:      parseInt(process.env.RATE_LIMIT_MAX)        || 100,
  standardHeaders: true,
  legacyHeaders:   false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use(globalLimiter);

// ============================================================
// GENERAL MIDDLEWARE
// ============================================================
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(morgan('dev'));
app.use(requestLogger);

// ============================================================
// SERVE STATIC FRONTEND FILES
// ============================================================
// Serve the portfolio HTML/CSS/JS from the project root
app.use(express.static(path.join(__dirname, '..')));

// ============================================================
// API ROUTES
// ============================================================
app.use('/api/health',   healthRouter);
app.use('/api/contact',  contactRouter);
app.use('/api/messages', messagesRouter);

// Catch-all: serve index.html for any unmatched routes (SPA support)
app.get('*', (req, res) => {
  // Only for non-API routes
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
  } else {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
  }
});

// ============================================================
// ERROR HANDLER (must be last)
// ============================================================
app.use(errorHandler);

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║       BALAYOGESH V — PORTFOLIO SERVER            ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  🚀  Server running at: http://localhost:${PORT}     ║`);
  console.log(`║  🌍  Environment:        ${(process.env.NODE_ENV || 'development').padEnd(24)}║`);
  console.log('║  📡  API base:           /api                    ║');
  console.log('╚══════════════════════════════════════════════════╝');
  console.log('');
});

module.exports = app;
