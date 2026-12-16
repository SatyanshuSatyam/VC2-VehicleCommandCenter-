const { SupportTicket, User } = require('../models');
const { askSupportAssistant } = require('../utils/supportAssistant');
const { inferSupportCategory } = require('../utils/supportKnowledge');
const {
  MAX_MESSAGE_LENGTH,
  sanitizePagePath,
  sanitizeTicketText,
  truncate,
} = require('../utils/aiSafety');

const CATEGORIES = [
  'login', 'navigation', 'vehicles', 'drivers', 'clients', 'bookings',
  'trips', 'expenses', 'emi', 'analytics', 'technical', 'other',
];
const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['open', 'in-progress', 'resolved', 'closed'];

const SUBJECT_MAX = 160;
const TICKET_MESSAGE_MAX = 4000;
const NOTES_MAX = 4000;

// Lightweight in-memory rate limiting (per process, per user).
const assistantHits = new Map();
const ticketHits = new Map();
const WINDOW_MS = 60 * 1000;

function hitLimit(store, key, max, windowMs) {
  const now = Date.now();
  const recent = (store.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= max) {
    store.set(key, recent);
    return true;
  }
  recent.push(now);
  store.set(key, recent);
  if (store.size > 500) {
    for (const [k, timestamps] of store) {
      if (!timestamps.some((ts) => now - ts < windowMs)) store.delete(k);
    }
  }
  return false;
}

const routeId = (id) => /^\d+$/.test(String(id)) ? Number(id) : null;

exports.askAssistant = async (req, res, next) => {
  try {
    const userId = req.user?.id || 'anonymous';
    if (hitLimit(assistantHits, `a:${userId}`, 40, WINDOW_MS)) {
      return res.status(429).json({
        success: false,
        message: 'Too many assistant requests. Please wait a moment and try again.',
      });
    }

    const { message, pagePath, visibleError, history } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a question.' });
    }
    if (message.length > MAX_MESSAGE_LENGTH * 2) {
      return res.status(400).json({
        success: false,
        message: `Question is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    const result = await askSupportAssistant({ message, pagePath, visibleError, history });
    res.json({ success: true, data: result });
  } catch (e) { next(e); }
};

exports.createTicket = async (req, res, next) => {
  try {
    const userId = req.user?.id || 'anonymous';
    if (hitLimit(ticketHits, `t:${userId}`, 10, 10 * 60 * 1000)) {
      return res.status(429).json({
        success: false,
        message: 'Too many support tickets created recently. Please wait before trying again.',
      });
    }

    const body = req.body || {};
    const subjectRaw = typeof body.subject === 'string' ? body.subject.trim() : '';
    const messageRaw = typeof body.message === 'string' ? body.message.trim() : '';

    if (!subjectRaw) {
      return res.status(400).json({ success: false, message: 'Subject is required.' });
    }
    if (!messageRaw) {
      return res.status(400).json({ success: false, message: 'Please describe the issue.' });
    }
    if (subjectRaw.length > SUBJECT_MAX) {
      return res.status(400).json({
        success: false,
        message: `Subject is too long. Please keep it under ${SUBJECT_MAX} characters.`,
      });
    }
    if (messageRaw.length > TICKET_MESSAGE_MAX) {
      return res.status(400).json({
        success: false,
        message: `Message is too long. Please keep it under ${TICKET_MESSAGE_MAX} characters.`,
      });
    }

    const subject = sanitizeTicketText(subjectRaw, SUBJECT_MAX);
    const message = sanitizeTicketText(messageRaw, TICKET_MESSAGE_MAX);
    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Subject and message are required.' });
    }

    let category = body.category;
    if (category === undefined || category === null || category === '') {
      const pagePath = sanitizePagePath(body.pagePath);
      category = inferSupportCategory(`${subject} ${message}`, pagePath);
    }
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ success: false, message: 'Invalid support category.' });
    }

    let priority = body.priority || 'medium';
    if (!PRIORITIES.includes(priority)) {
      return res.status(400).json({ success: false, message: 'Invalid priority.' });
    }

    const ticket = await SupportTicket.create({
      userId: req.user?.id || null,
      subject,
      message,
      category,
      pagePath: sanitizePagePath(body.pagePath),
      priority,
      status: 'open',
    });

    res.status(201).json({ success: true, data: ticket });
  } catch (e) { next(e); }
};

exports.getMyTickets = async (req, res, next) => {
  try {
    const data = await SupportTicket.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 200,
    });
    res.json({ success: true, count: data.length, data });
  } catch (e) { next(e); }
};

exports.getAllTickets = async (req, res, next) => {
  try {
    const data = await SupportTicket.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'email', 'role'],
        required: false,
      }],
      order: [['createdAt', 'DESC']],
      limit: 300,
    });
    res.json({ success: true, count: data.length, data });
  } catch (e) { next(e); }
};

exports.updateTicket = async (req, res, next) => {
  try {
    const id = routeId(req.params.id);
    if (id === null) {
      return res.status(404).json({ success: false, message: 'Support ticket not found' });
    }

    const ticket = await SupportTicket.findByPk(id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Support ticket not found' });
    }

    const body = req.body || {};
    const data = {};

    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) {
        return res.status(400).json({ success: false, message: 'Invalid ticket status.' });
      }
      data.status = body.status;
    }
    if (body.priority !== undefined) {
      if (!PRIORITIES.includes(body.priority)) {
        return res.status(400).json({ success: false, message: 'Invalid priority.' });
      }
      data.priority = body.priority;
    }
    if (body.resolutionNotes !== undefined) {
      if (body.resolutionNotes === null || body.resolutionNotes === '') {
        data.resolutionNotes = null;
      } else if (typeof body.resolutionNotes !== 'string') {
        return res.status(400).json({ success: false, message: 'Resolution notes must be text.' });
      } else if (body.resolutionNotes.length > NOTES_MAX) {
        return res.status(400).json({
          success: false,
          message: `Resolution notes are too long. Please keep them under ${NOTES_MAX} characters.`,
        });
      } else {
        const notes = sanitizeTicketText(body.resolutionNotes, NOTES_MAX);
        data.resolutionNotes = notes || null;
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update.' });
    }

    await ticket.update(data);

    const updated = await SupportTicket.findByPk(ticket.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'email', 'role'],
        required: false,
      }],
    });
    res.json({ success: true, data: updated });
  } catch (e) { next(e); }
};

// Exported for tests/diagnostics.
exports._constants = { CATEGORIES, PRIORITIES, STATUSES, truncate };
