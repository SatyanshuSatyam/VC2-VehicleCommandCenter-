import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box, Fab, Paper, Typography, IconButton, TextField, Button, Chip,
  CircularProgress, Alert, MenuItem,
} from '@mui/material';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import { supportService } from '../../services/supportService';
import {
  SUPPORT_CATEGORIES,
  SUPPORT_PRIORITY_LABELS,
} from '../../utils/constants';
import {
  readLastError,
  clearLastError,
  formatLastError,
} from '../../utils/supportError';

const WELCOME =
  'Hi! I\'m the VC2 Support Assistant. Ask me how to use a screen in VC2 or describe an error you are seeing, and I\'ll help you fix it.\n' +
  'I only answer VC2 questions and never need your password, token or other secrets. If I can\'t solve it, you can raise the query to support.';

const QUICK_PROMPTS = [
  'How do I start a trip?',
  'Why can\'t I delete a vehicle?',
  'How do I upload an expense receipt?',
  'How do I mark an EMI as paid?',
  'My trip won\'t complete — what should I check?',
];

const SupportAssistant = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'assistant', text: WELCOME }]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);
  const [lastResult, setLastResult] = useState(null);
  const [lastQuestion, setLastQuestion] = useState('');
  const [lastError, setLastError] = useState(null);
  const [showEscalate, setShowEscalate] = useState(false);
  const [ticketForm, setTicketForm] = useState({ subject: '', category: 'other', priority: 'medium', message: '' });
  const [ticketBusy, setTicketBusy] = useState(false);
  const [ticketError, setTicketError] = useState(null);
  const [createdTicket, setCreatedTicket] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) setLastError(readLastError());
  }, [open, location.pathname]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, open, showEscalate, createdTicket]);

  const sendMessage = async (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || sending) return;

    const priorHistory = history.slice(-4);
    const errInfo = readLastError();
    const visibleError = errInfo ? formatLastError(errInfo) : undefined;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    setInput('');
    setSending(true);
    setLastResult(null);
    setShowEscalate(false);
    setTicketError(null);
    setCreatedTicket(null);

    try {
      const res = await supportService.ask({
        message: text,
        pagePath: location.pathname,
        visibleError,
        history: priorHistory,
      });
      const data = res.data?.data;
      if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Invalid assistant response');
      }
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
      setLastResult(data);
      setLastQuestion(text);
      setHistory((prev) => [...prev, text].slice(-4));
    } catch (err) {
      const msg = err.response?.data?.message
        || 'I could not reach the support assistant right now. Please try again in a moment, or raise this query to support.';
      setMessages((prev) => [...prev, { role: 'assistant', text: msg, isError: true }]);
      setLastResult({ canEscalate: true, suggestedCategory: 'technical' });
      setLastQuestion(text);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const openEscalation = () => {
    const q = (lastQuestion || '').replace(/\s+/g, ' ').trim();
    const subject = (q || 'VC2 support request').slice(0, 100);
    const suggested = lastResult?.suggestedCategory;
    const category = SUPPORT_CATEGORIES.some((c) => c.value === suggested) ? suggested : 'other';
    const errInfo = readLastError();
    const message = (lastQuestion || '') + (errInfo ? `\n\nRecent error: ${formatLastError(errInfo)}` : '');
    setTicketForm({ subject, category, priority: 'medium', message: message.trim() });
    setTicketError(null);
    setCreatedTicket(null);
    setShowEscalate(true);
  };

  const submitTicket = async () => {
    if (!ticketForm.subject.trim() || !ticketForm.message.trim()) {
      setTicketError('Please add a subject and describe the issue.');
      return;
    }
    setTicketBusy(true);
    setTicketError(null);
    try {
      const res = await supportService.createTicket({
        subject: ticketForm.subject.trim(),
        message: ticketForm.message.trim(),
        category: ticketForm.category,
        priority: ticketForm.priority,
        pagePath: location.pathname,
      });
      const ticket = res.data?.data;
      setCreatedTicket(ticket);
      setShowEscalate(false);
      setLastResult(null);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Your query has been raised to support. Ticket number: ${ticket?.ticketNumber || '(not returned)'}. You can view updates on the Support page.`,
        },
      ]);
    } catch (err) {
      setTicketError(err.response?.data?.message || 'Could not create the ticket. Please try again.');
    } finally {
      setTicketBusy(false);
    }
  };

  const dismissError = () => {
    setLastError(null);
    clearLastError();
  };

  const goToSupport = () => {
    setOpen(false);
    navigate('/support');
  };

  const updateTicketField = (field) => (e) => {
    setTicketForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (ticketError) setTicketError(null);
  };

  return (
    <>
      <Fab
        color="primary"
        aria-label={open ? 'Close support assistant' : 'Open support assistant'}
        onClick={() => setOpen((v) => !v)}
        sx={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 1500,
          bgcolor: 'var(--vc2-navy)',
          '&:hover': { bgcolor: 'var(--vc2-blue)' },
        }}
      >
        {open ? <CloseIcon /> : <SupportAgentIcon />}
      </Fab>

      {open && (
        <Paper
          elevation={10}
          sx={{
            position: 'fixed', bottom: 92, right: 24, zIndex: 1500,
            width: { xs: 'calc(100vw - 32px)', sm: 400 },
            height: { xs: 'calc(100vh - 136px)', sm: 620 },
            maxHeight: 'calc(100vh - 116px)',
            display: 'flex', flexDirection: 'column',
            borderRadius: 3, overflow: 'hidden',
            border: '1px solid var(--vc2-border)',
          }}
        >
          <Box sx={{ bgcolor: 'var(--vc2-navy)', color: '#fff', px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
            <SupportAgentIcon sx={{ color: 'var(--vc2-accent)' }} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 17, letterSpacing: 0.5, lineHeight: 1.15 }}>
                VC2 SUPPORT ASSISTANT
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.72)', display: 'block' }}>
                VC2 topics only · Guidance, not actions
              </Typography>
            </Box>
            <IconButton size="small" aria-label="Close support assistant" onClick={() => setOpen(false)} sx={{ color: '#fff' }}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {lastError && !createdTicket && (
            <Box sx={{ px: 2, py: 0.8, bgcolor: '#fff8e6', borderBottom: '1px solid #f0dfa8', display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="caption" sx={{ flex: 1, color: '#6f5200', wordBreak: 'break-word', lineHeight: 1.35 }}>
                Recent error detected: {formatLastError(lastError)}
              </Typography>
              <Button size="small" onClick={dismissError} sx={{ minWidth: 0, fontSize: 11, color: '#6f5200', flexShrink: 0 }}>
                Dismiss
              </Button>
            </Box>
          )}

          <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2, bgcolor: '#f7f9fd' }}>
            {messages.map((m, idx) => (
              <Box key={idx} sx={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', mb: 1.5 }}>
                <Box
                  sx={{
                    maxWidth: '88%', px: 1.5, py: 1.1, borderRadius: 2,
                    bgcolor: m.role === 'user' ? 'var(--vc2-navy)' : (m.isError ? '#fff1f1' : '#fff'),
                    color: m.role === 'user' ? '#fff' : 'var(--vc2-text)',
                    border: m.role === 'user' ? 'none' : `1px solid ${m.isError ? '#f3c2c2' : 'var(--vc2-border)'}`,
                    fontSize: 13.5, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                  }}
                >
                  {m.text}
                </Box>
              </Box>
            ))}

            {sending && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'var(--vc2-muted)', mb: 1 }}>
                <CircularProgress size={14} />
                <Typography variant="caption">Checking the VC2 knowledge base…</Typography>
              </Box>
            )}

            {!sending && lastResult?.canEscalate && !showEscalate && !createdTicket && (
              <Box sx={{
                mt: 1, p: 1.5, borderRadius: 2, bgcolor: '#fff',
                border: '1px dashed var(--vc2-accent)', display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', gap: 1.5,
              }}>
                <Typography variant="body2" sx={{ fontSize: 12.5, color: 'var(--vc2-muted)' }}>
                  Still stuck? Raise this query to the support team.
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  onClick={openEscalation}
                  sx={{ bgcolor: 'var(--vc2-accent)', flexShrink: 0, fontSize: 12 }}
                >
                  Raise to support
                </Button>
              </Box>
            )}
            <div ref={endRef} />
          </Box>

          {createdTicket && (
            <Box sx={{ p: 1.5, borderTop: '1px solid var(--vc2-border)', bgcolor: '#f0faf3' }}>
              <Alert severity="success" sx={{ mb: 1, py: 0.5 }}>
                Query raised to support. Ticket number: <strong>{createdTicket.ticketNumber}</strong>
              </Alert>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" variant="contained" onClick={goToSupport} sx={{ bgcolor: 'var(--vc2-navy)' }}>
                  View my tickets
                </Button>
                <Button size="small" variant="outlined" onClick={() => setCreatedTicket(null)}>
                  Dismiss
                </Button>
              </Box>
            </Box>
          )}

          {showEscalate && !createdTicket && (
            <Box sx={{ p: 2, borderTop: '1px solid var(--vc2-border)', bgcolor: '#fff', maxHeight: '52%', overflowY: 'auto' }}>
              <Typography sx={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, color: 'var(--vc2-navy)', mb: 0.5 }}>
                RAISE TO SUPPORT
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Describe the issue and the exact error. Never include passwords, tokens or secrets.
              </Typography>
              {ticketError && <Alert severity="error" sx={{ mb: 1, py: 0.5 }}>{ticketError}</Alert>}
              <TextField
                label="Subject"
                value={ticketForm.subject}
                onChange={updateTicketField('subject')}
                size="small"
                fullWidth
                sx={{ mb: 1 }}
                slotProps={{ htmlInput: { maxLength: 160 } }}
              />
              <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField label="Category" select value={ticketForm.category} onChange={updateTicketField('category')} size="small" fullWidth>
                  {SUPPORT_CATEGORIES.map((c) => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
                </TextField>
                <TextField label="Priority" select value={ticketForm.priority} onChange={updateTicketField('priority')} size="small" fullWidth>
                  {Object.entries(SUPPORT_PRIORITY_LABELS).map(([value, label]) => (
                    <MenuItem key={value} value={value}>{label}</MenuItem>
                  ))}
                </TextField>
              </Box>
              <TextField
                label="Describe the issue"
                value={ticketForm.message}
                onChange={updateTicketField('message')}
                size="small"
                fullWidth
                multiline
                minRows={2}
                maxRows={5}
                slotProps={{ htmlInput: { maxLength: 4000 } }}
              />
              <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                <Button size="small" variant="contained" disabled={ticketBusy} onClick={submitTicket} sx={{ bgcolor: 'var(--vc2-accent)' }}>
                  {ticketBusy ? 'Submitting…' : 'Submit ticket'}
                </Button>
                <Button size="small" variant="outlined" disabled={ticketBusy} onClick={() => setShowEscalate(false)}>
                  Cancel
                </Button>
              </Box>
            </Box>
          )}

          {!showEscalate && !createdTicket && (
            <Box sx={{ px: 2, pt: 1, bgcolor: '#fff', borderTop: '1px solid var(--vc2-border)' }}>
              {messages.length <= 1 && !sending && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1 }}>
                  {QUICK_PROMPTS.map((prompt) => (
                    <Chip
                      key={prompt}
                      label={prompt}
                      size="small"
                      clickable
                      onClick={() => sendMessage(prompt)}
                      sx={{ fontSize: 11.5, height: 26, bgcolor: '#eef2fa', color: 'var(--vc2-blue)' }}
                    />
                  ))}
                </Box>
              )}
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', pb: 1 }}>
                <TextField
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask a VC2 question…"
                  size="small"
                  fullWidth
                  multiline
                  maxRows={3}
                  disabled={sending}
                  slotProps={{ htmlInput: { maxLength: 1000, 'aria-label': 'Ask a VC2 support question' } }}
                />
                <IconButton
                  color="primary"
                  onClick={() => sendMessage(input)}
                  disabled={sending || !input.trim()}
                  aria-label="Send message"
                  sx={{ bgcolor: 'var(--vc2-navy)', color: '#fff', '&:hover': { bgcolor: 'var(--vc2-blue)' }, '&.Mui-disabled': { bgcolor: '#c9d1e2', color: '#fff' } }}
                >
                  {sending ? <CircularProgress size={18} color="inherit" /> : <SendIcon fontSize="small" />}
                </IconButton>
              </Box>
            </Box>
          )}

          <Box sx={{
            px: 2, py: 0.75, borderTop: '1px solid var(--vc2-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, bgcolor: '#fff',
          }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
              Don&apos;t paste passwords or tokens.
            </Typography>
            <Button size="small" onClick={goToSupport} sx={{ fontSize: 11.5, minWidth: 0, py: 0.25 }}>
              Support page
            </Button>
          </Box>
        </Paper>
      )}
    </>
  );
};

export default SupportAssistant;
