// ============================================================
// ROUTE: GET /api/messages
// Admin endpoint to view all stored contact messages
// Returns messages sorted by newest first
// ============================================================

'use strict';

const express = require('express');
const path    = require('path');
const fs      = require('fs');

const router = express.Router();

const DATA_FILE = path.join(__dirname, '..', 'data', 'messages.json');

function readMessages() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return [];
  }
}

function writeMessages(messages) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(messages, null, 2));
}

// ============================================================
// GET /api/messages
// Returns all contact messages (paginated)
// Query params: ?page=1&limit=10
// ============================================================
router.get('/', (req, res) => {
  const messages = readMessages();
  const page     = Math.max(1, parseInt(req.query.page)  || 1);
  const limit    = Math.min(50, parseInt(req.query.limit) || 10);
  const start    = (page - 1) * limit;
  const paginated = messages.slice(start, start + limit);

  res.json({
    success:    true,
    total:      messages.length,
    page,
    limit,
    totalPages: Math.ceil(messages.length / limit),
    data:       paginated,
  });
});

// ============================================================
// GET /api/messages/:id
// Returns a single message by ID and marks it as read
// ============================================================
router.get('/:id', (req, res) => {
  const messages = readMessages();
  const idx      = messages.findIndex(m => m.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Message not found.' });
  }

  // Mark as read
  if (!messages[idx].read) {
    messages[idx].read = true;
    messages[idx].readAt = new Date().toISOString();
    writeMessages(messages);
  }

  res.json({ success: true, data: messages[idx] });
});

// ============================================================
// DELETE /api/messages/:id
// Deletes a single message by ID
// ============================================================
router.delete('/:id', (req, res) => {
  let messages = readMessages();
  const before = messages.length;
  messages     = messages.filter(m => m.id !== req.params.id);

  if (messages.length === before) {
    return res.status(404).json({ success: false, message: 'Message not found.' });
  }

  writeMessages(messages);
  res.json({ success: true, message: 'Message deleted successfully.' });
});

// ============================================================
// PATCH /api/messages/:id/read
// Marks a message as read/unread
// Body: { read: true/false }
// ============================================================
router.patch('/:id/read', (req, res) => {
  const messages = readMessages();
  const idx      = messages.findIndex(m => m.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Message not found.' });
  }

  messages[idx].read   = req.body.read !== false;
  messages[idx].readAt = messages[idx].read ? new Date().toISOString() : null;
  writeMessages(messages);

  res.json({ success: true, data: messages[idx] });
});

module.exports = router;
