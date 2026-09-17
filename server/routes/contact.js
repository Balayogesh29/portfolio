// ============================================================
// ROUTE: POST /api/contact
// Handles contact form submissions:
//   - Validates input
//   - Saves to JSON file (messages.json)
//   - Optionally sends email via Nodemailer
// ============================================================

'use strict';

const express   = require('express');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const path      = require('path');
const fs        = require('fs');
const nodemailer = require('nodemailer');

const router = express.Router();

// ---- Per-Route Rate Limiter ----
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max:      parseInt(process.env.CONTACT_RATE_LIMIT_MAX) || 5,
  message: {
    success: false,
    message: 'Too many messages sent. Please wait 15 minutes before trying again.',
  },
  standardHeaders: true,
  legacyHeaders:   false,
});

// ---- Data file path ----
const DATA_DIR  = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'messages.json');

// Ensure data directory and file exist
function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
}

// Read messages from JSON
function readMessages() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// Write messages to JSON
function writeMessages(messages) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(messages, null, 2));
}

// ---- Input Validator ----
function validateContactInput({ name, email, subject, message }) {
  const errors = [];

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters.');
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push('A valid email address is required.');
  }
  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    errors.push('Message must be at least 10 characters.');
  }
  if (name && name.trim().length > 100) {
    errors.push('Name must be under 100 characters.');
  }
  if (message && message.trim().length > 2000) {
    errors.push('Message must be under 2000 characters.');
  }

  return errors;
}

// ---- Nodemailer Transporter ----
function createTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS ||
      process.env.EMAIL_PASS === 'your_gmail_app_password_here') {
    return null; // Email not configured
  }
  return nodemailer.createTransport({
    host:   process.env.EMAIL_HOST   || 'smtp.gmail.com',
    port:   parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

// ---- Send Email Notification ----
async function sendEmailNotification(entry) {
  const transporter = createTransporter();
  if (!transporter) return { sent: false, reason: 'Email not configured' };

  const mailOptions = {
    from:    `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
    to:       process.env.EMAIL_TO || process.env.EMAIL_USER,
    replyTo:  entry.email,
    subject: `[Portfolio] New message from ${entry.name}${entry.subject ? ': ' + entry.subject : ''}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0d0d10;color:#f0f0f8;border-radius:12px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#00e5ff,#7c3aed);padding:24px 30px;">
          <h2 style="margin:0;color:#000;font-size:22px;">New Portfolio Message</h2>
        </div>
        <div style="padding:30px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;color:#8888a0;font-size:13px;width:100px;">From</td>
              <td style="padding:10px 0;font-weight:600;">${entry.name}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#8888a0;font-size:13px;">Email</td>
              <td style="padding:10px 0;"><a href="mailto:${entry.email}" style="color:#00e5ff;">${entry.email}</a></td>
            </tr>
            ${entry.subject ? `
            <tr>
              <td style="padding:10px 0;color:#8888a0;font-size:13px;">Subject</td>
              <td style="padding:10px 0;">${entry.subject}</td>
            </tr>` : ''}
            <tr>
              <td style="padding:10px 0;color:#8888a0;font-size:13px;vertical-align:top;">Message</td>
              <td style="padding:10px 0;line-height:1.7;">${entry.message.replace(/\n/g, '<br>')}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#8888a0;font-size:13px;">Received</td>
              <td style="padding:10px 0;font-size:13px;">${new Date(entry.createdAt).toLocaleString()}</td>
            </tr>
          </table>
          <div style="margin-top:24px;padding-top:20px;border-top:1px solid #1e1e26;">
            <a href="mailto:${entry.email}?subject=Re: ${encodeURIComponent(entry.subject || 'Your portfolio message')}"
               style="background:linear-gradient(135deg,#00e5ff,#00b8d4);color:#000;text-decoration:none;padding:12px 24px;border-radius:99px;font-weight:700;font-size:14px;">
              Reply to ${entry.name}
            </a>
          </div>
        </div>
        <div style="padding:16px 30px;text-align:center;color:#555568;font-size:12px;border-top:1px solid #1e1e26;">
          Sent from your portfolio at ${process.env.SITE_URL || 'http://localhost:3000'}
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
  return { sent: true };
}

// ============================================================
// POST /api/contact
// ============================================================
router.post('/', contactLimiter, async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    // Validate
    const errors = validateContactInput({ name, email, subject, message });
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // Build message entry
    const entry = {
      id:        uuidv4(),
      name:      name.trim(),
      email:     email.trim().toLowerCase(),
      subject:   subject ? subject.trim() : '',
      message:   message.trim(),
      ip:        req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'] || 'unknown',
      createdAt: new Date().toISOString(),
      read:      false,
    };

    // Persist to JSON
    const messages = readMessages();
    messages.unshift(entry); // newest first
    writeMessages(messages);

    // Try to send email (non-blocking — don't fail if email fails)
    let emailStatus = { sent: false, reason: 'Email not configured' };
    try {
      emailStatus = await sendEmailNotification(entry);
    } catch (emailErr) {
      console.warn('[Contact] Email send failed:', emailErr.message);
      emailStatus = { sent: false, reason: emailErr.message };
    }

    console.log(`[Contact] New message from ${entry.name} <${entry.email}> | ID: ${entry.id}`);

    return res.status(201).json({
      success:  true,
      message:  "Thanks for reaching out! I'll get back to you soon.",
      id:       entry.id,
      emailSent: emailStatus.sent,
    });

  } catch (err) {
    next(err);
  }
});

// ============================================================
// GET /api/contact/count
// Returns the total number of messages received
// ============================================================
router.get('/count', (req, res) => {
  const messages = readMessages();
  res.json({
    success: true,
    total:   messages.length,
    unread:  messages.filter(m => !m.read).length,
  });
});

module.exports = router;
