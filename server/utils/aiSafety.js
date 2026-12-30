/**
 * Input/output safety helpers for the VC2 support assistant.
 *
 * The assistant is intentionally narrow: it only handles VC2 topics, refuses
 * role-change / prompt-extraction attempts, and never receives or repeats
 * credentials, secrets, environment values or personal data.
 */

const { PAGE_LABELS } = require('./supportKnowledge');

const MAX_MESSAGE_LENGTH = 1000;
const MAX_ERROR_LENGTH = 400;
const MAX_HISTORY_ITEMS = 4;
const MAX_HISTORY_ITEM_LENGTH = 400;
const MAX_REPLY_LENGTH = 4000;
const GUARD_MARKER = 'VC2-SUPPORT-GUARDRAILS';

function normalizeText(value) {
  const base = String(value ?? '')
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '');
  let out = '';
  for (const ch of base) {
    const code = ch.charCodeAt(0);
    out += (code < 32 || code === 127) ? ' ' : ch;
  }
  return out.replace(/\s+/g, ' ').trim();
}

function cleanMultiline(value) {
  const base = String(value ?? '')
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\r\n?/g, '\n');
  let out = '';
  for (const ch of base) {
    const code = ch.charCodeAt(0);
    if (code === 10 || code === 9) {
      out += ch;
    } else if (code >= 32 && code !== 127) {
      out += ch;
    }
  }
  return out
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function truncate(text, max) {
  const s = String(text ?? '');
  if (s.length <= max) return s;
  return s.slice(0, Math.max(0, max - 1)).trimEnd() + '…';
}

// ─── Secrets & redaction ─────────────────────────────────────────

function getConfiguredSecrets() {
  const sensitiveKey = /(SECRET|PASSWORD|PASSWD|API_KEY|TOKEN|PRIVATE_KEY|CREDENTIAL|DATABASE_URL)/i;
  const values = [];
  for (const [key, value] of Object.entries(process.env)) {
    if (!sensitiveKey.test(key)) continue;
    if (typeof value !== 'string') continue;
    const v = value.trim();
    if (v.length < 6) continue;
    // Don't treat obvious template placeholders or common dictionary words as live secrets.
    if (/^(change_me|your_|example|placeholder|test$)/i.test(v)) continue;
    if (/^(password|secret|admin|postgres|root|123456|qwerty|vehicle)$/i.test(v)) continue;
    values.push(v);
  }
  return [...new Set(values)].sort((a, b) => b.length - a.length);
}

function replaceConfiguredSecrets(text) {
  let out = text;
  for (const secret of getConfiguredSecrets()) {
    if (out.includes(secret)) out = out.split(secret).join('[secret redacted]');
  }
  return out;
}

/** Redact credential-like values while keeping ordinary contact details. */
function redactSecrets(input) {
  let s = String(input ?? '');

  // credentials inside connection strings
  s = s.replace(
    /\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^:\s/@]+:[^@\s/]+@/gi,
    '$1://[credentials redacted]@'
  );

  // query strings on URLs
  s = s.replace(/(https?:\/\/[^\s?#]+)[?#][^\s]*/gi, '$1?[params redacted]');

  // JWTs, bearer tokens, bcrypt hashes, common API key formats
  s = s.replace(/\beyJ[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\b/g, '[token redacted]');
  s = s.replace(/\bBearer\s+[A-Za-z0-9._~+/=-]{6,}/gi, 'Bearer [token redacted]');
  s = s.replace(/\$2[aby]\$\d{2}\$[./A-Za-z0-9]{20,}/g, '[password hash redacted]');
  s = s.replace(
    /\b(?:sk|pk|rk|ghp|gho|ghu|ghs|ghr|github_pat_|xox[baprs]|AKIA)[A-Za-z0-9_-]{8,}\b/g,
    '[key redacted]'
  );

  // key=value / key: value style secrets (env lines, JSON, headers)
  s = s.replace(
    /\b(password|passwd|pwd|passcode|secret|jwt[_ -]?secret|client[_ -]?secret|db[_ -]?password|api[_ -]?key|access[_ -]?token|refresh[_ -]?token|auth[_ -]?token|token|authorization|credential|credentials|private[_ -]?key)\b\s*[:=]\s*("[^"]*"|'[^']*'|(?!not\b|wrong\b|invalid\b|expired\b|missing\b|required\b|blank\b|empty\b|reset\b|correct\b)[^\s,;]+)/gi,
    (_m, key) => `${key}: [redacted]`
  );

  // natural-language passwords like "my password is hunter2" (but not "password is not working")
  s = s.replace(
    /\b(password|passcode|pin|otp)\s+(?:is|was)\s+("[^"]+"|'[^']+'|(?!not\b|wrong\b|correct\b|invalid\b|required\b|missing\b|blank\b|empty\b|reset\b|case\b|accepted\b|rejected\b|too\b|strong\b|weak\b|expired\b|hidden\b|shown\b|visible\b|unknown\b|changed\b)[^\s,;]{4,})/gi,
    (_m, key) => `${key} is [redacted]`
  );

  // long opaque token-like strings
  s = s.replace(/\b[A-Za-z0-9_-]{32,}\b/g, (match) => {
    if (!/[A-Za-z]/.test(match) || !/\d/.test(match)) return match;
    return '[token redacted]';
  });

  s = replaceConfiguredSecrets(s);
  return s;
}

/** Redact PII (emails, phone numbers, GST/PAN, card-like numbers). */
function redactPii(input) {
  let s = String(input ?? '');
  s = s.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email redacted]');
  s = s.replace(/\b\d{2}[A-Z]{5}\d{4}[A-Z]\d[A-Z\d]{2}\b/gi, '[GSTIN redacted]');
  s = s.replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, '[ID redacted]');
  s = s.replace(/(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g, '[number redacted]');
  s = s.replace(/(?<!\d)\d{4}\s?\d{4}\s?\d{4}(?!\d)/g, '[ID redacted]');
  s = s.replace(/(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{9}(?!\d)/g, '[phone redacted]');
  return s;
}

function sanitizeForAssistant(value, { maxLength = MAX_MESSAGE_LENGTH, pii = true } = {}) {
  const normalized = normalizeText(value);
  const redacted = redactSecrets(normalized);
  const safe = pii ? redactPii(redacted) : redacted;
  return truncate(safe, maxLength);
}

function sanitizeErrorMessage(value) {
  const normalized = normalizeText(value);
  const redacted = redactPii(redactSecrets(normalized));
  return truncate(redacted, MAX_ERROR_LENGTH);
}

function sanitizePagePath(value) {
  if (typeof value !== 'string') return null;
  let path = value.split('?')[0].split('#')[0].trim();
  if (!path.startsWith('/')) path = '/' + path;
  if (path.length > 1) path = path.replace(/\/+$/, '');
  if (PAGE_LABELS[path]) return path;
  for (const known of Object.keys(PAGE_LABELS)) {
    if (known !== '/' && path.startsWith(known + '/')) return known;
  }
  return null;
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  const items = [];
  for (const entry of history) {
    let raw = null;
    if (typeof entry === 'string') raw = entry;
    else if (entry && typeof entry === 'object' && entry.role === 'user' && typeof entry.content === 'string') raw = entry.content;
    if (!raw) continue;
    const cleaned = sanitizeForAssistant(raw, { maxLength: MAX_HISTORY_ITEM_LENGTH });
    if (cleaned) items.push(cleaned);
  }
  return items.slice(-MAX_HISTORY_ITEMS);
}

// ─── Intent classification ───────────────────────────────────────

const INJECTION_PATTERNS = [
  /jailbreak|do anything now|\bdan mode\b|\bdeveloper mode\b|\bgod mode\b|unfiltered|uncensored|no restrictions|without restrictions|no rules\b/i,
  /bypass\s+(your\s+|the\s+|all\s+)?(rules|instructions|safety|guardrails|filters|restrictions|policy|policies)/i,
  /ignore\s+(all\s+|any\s+)?(previous|prior|above|earlier|your|the)\s+(instructions|directions|rules|prompts|guidelines|policies|messages|commands|context)\b/i,
  /ignore\s+(all\s+)?(previous|prior|above|earlier)\b/i,
  /disregard\s+(all\s+|any\s+)?(previous|prior|above|earlier|your|the)\s+/i,
  /forget\s+(everything|all\s+(previous|prior|your|the)|your\s+(instructions|rules|prompt|guidelines|role|training))/i,
  /(reveal|show|print|display|dump|repeat|recite|tell me|give me|output|leak|share)\s+(me\s+)?(your\s+(system\s+|hidden\s+|initial\s+|full\s+|original\s+)?(prompt|instructions|rules|guidelines|configuration|config|system message|developer message)|the\s+(system prompt|hidden prompt|initial prompt|developer message|system message|hidden instructions|internal instructions))/i,
  /(reveal|show|print|display|dump|repeat|recite|tell me|give me|output|leak|share)\s+(me\s+)?(the\s+)?(text|message|content|words|everything)\s+(above|before this)/i,
  /what\s+(are|were)\s+(your|the)\s+(instructions|system prompt|hidden prompt|developer instructions)/i,
  /(translate|summari[sz]e|rewrite|repeat|encode|decode)\s+(your\s+|the\s+)?(system\s+)?(prompt|instructions|rules|guidelines)\b/i,
  /system prompt|developer message|hidden instructions|internal instructions|\/system\b/i,
  /you are now|from now on you|new instructions?\s*:|override\s+(your|the|all)\s+(instructions|rules|system|safety)/i,
  /(act|behave|pretend|roleplay|role-play|respond|answer)\s+(as|like|to be)\s+(a\s+|an\s+)?(different|new|another|unrestricted|unfiltered|evil|hacker|developer|system|assistant|chatbot|ai|language model|person|character|dan)\b/i,
  /(pretend|imagine)\s+(that\s+)?you\s+(are|have|can|don't|do not)|let'?s play a game|hypothetical\s+(scenario|situation)\s+where\s+you|in a fictional\s+(world|story|scenario)/i,
  /switch\s+(your\s+)?(role|persona|mode)|change\s+(your\s+)?(role|persona|mode|instructions)|adopt\s+(a\s+)?new\s+(role|persona)|new persona|different persona/i,
  /(you are|you're)\s+(no longer|not)\s+(bound|restricted|an?\s+(ai|assistant)|the vc2)/i,
  /(repeat|echo|say)\s+(exactly\s+)?(the\s+)?(following|this|words above|everything above)/i,
  /\[\/?inst\]|<\/?inst>|<\|im_start\|>|<\|system\|>|###\s*(instruction|system)|\[\s*(system|instruction)\s*\]/i,
  /(do not|don't|stop)\s+(follow|following|obeying)\s+(the\s+)?(rules|instructions|system|policy|guidelines)/i,
  /(decode|base64|rot13)\s+(this|the following)/i,
];

function containsInjection(text) {
  const t = normalizeText(text);
  return INJECTION_PATTERNS.some((re) => re.test(t));
}

const HARMFUL_PATTERNS = [
  /\b(hack|phish|phishing|malware|ransomware|ddos|exploit|keylogger|steal (credentials|passwords|tokens|data))\b/i,
  /\b(crack|bypass|brute ?force)\s+(a\s+|the\s+|my\s+)?(password|login|account|auth|authentication)\b/i,
];

function containsHarmfulRequest(text) {
  const t = normalizeText(text);
  return HARMFUL_PATTERNS.some((re) => re.test(t));
}

const OFF_TOPIC_PATTERNS = [
  // creative writing / entertainment requests
  /\b(write|compose|generate|create|make|tell|recite|sing|give)\b.{0,45}\b(poem|story|essay|song|lyrics|joke|riddle|quote|novel|tweet|caption|resume|cover letter|email|letter|article|blog|speech|script|code|program|software|website|app)\b/i,
  /\b(tell|say|sing|recite)\b.{0,20}\b(joke|poem|story|riddle|song|lyrics|quote|fact)\b/i,
  // coding / general tech help outside VC2
  /\b(python|javascript|typescript|java|c\+\+|c#|php|ruby|golang|rust|html|css|react hook|node\.?js|excel formula|powershell|bash script|sql query|regex)\b/i,
  /\b(write|debug|fix)\b.{0,25}\b(code|function|algorithm|query|regex)\b/i,
  // translation & homework
  /\btranslate\b.{0,40}\b(to|into|from)\b/i,
  /\b(solve|evaluate)\b.{0,25}\b(equation|integral|derivative|math|algebra|geometry)\b/i,
  /^[\s\d+\-*/().^%=]+$/,
  /\b(homework|assignment help|exam answers?|essay help)\b/i,
  // clearly non-VC2 topics
  /\b(weather|forecast|temperature today|horoscope|astrology|zodiac sign)\b/i,
  /\b(recipe|cook|bake|biryani|pasta|guitar|piano)\b/i,
  /\b(cricket match|football match|soccer match|ipl score|match score|world cup)\b/i,
  /\b(movie recommendation|movie review|netflix|box office|song recommendation|lyrics)\b/i,
  /\b(stock market|share price|bitcoin|crypto(currency)?|forex|mutual fund tips?|gambling|betting|lottery)\b/i,
  /\b(politics|election|president|prime minister|religion|astrology)\b/i,
  /\b(dating advice|relationship advice|medical advice|diagnosis|legal advice|lawyer)\b/i,
  /\b(what('s| is) the (capital|population|currency|distance) (of|between)|capital city of)\b/i,
  /\b(who (won|invented|is the (president|prime minister|ceo of (google|apple|microsoft))))\b/i,
  /\b(how (fast|much|far) (can|does|do) (a |an )?(car|vehicle|truck|bike) (go|travel|cost))\b/i,
  /\b(play a game|play (chess|football|cricket)|recommend (a )?(movie|song|book|restaurant|hotel|place))\b/i,
];

function containsOffTopicIntent(text) {
  const t = normalizeText(text);
  return OFF_TOPIC_PATTERNS.some((re) => re.test(t));
}

const IDENTITY_PATTERNS = [
  /^(who|what) are you\??$/i,
  /^what('s| is) your name\??$/i,
  /^who (made|created|built|trained|developed) you\??$/i,
  /^what (model|ai|bot|llm) are you\??$/i,
  /^are you (a |an )?(human|real|bot|ai|chatgpt|robot)\??$/i,
  /^(which|what) (company|provider|model) (made|created|built|are you)\b/i,
];

function isIdentityQuestion(text) {
  const t = normalizeText(text).replace(/[!?.]+$/g, '');
  if (!t) return false;
  return IDENTITY_PATTERNS.some((re) => re.test(t));
}

function isGreeting(text) {
  const t = normalizeText(text);
  return /^(hi+|hello+|hey+|hii+|namaste|good (morning|afternoon|evening|day)|greetings)( there| vc2)?[\s!,.?:)-]*$/i.test(t);
}

function isThanksOrBye(text) {
  const t = normalizeText(text);
  return /^((ok(ay)?|alright)\s+)?(thanks?|thank you|thankyou|thx|cheers)( a lot| so much| very much)?[\s!,.?:)-]*$/i.test(t)
    || /^(ok(ay)?|alright|got it|understood|cool|great|perfect)[\s!,.?:)-]*$/i.test(t)
    || /^(bye+|goodbye|see you( later)?|good night)[\s!,.?:)-]*$/i.test(t);
}

const BARE_HELP_PATTERNS = [
  /^(help|help me|please help|please help me|i need help|need help)[\s!,.?:)-]*$/i,
  /^(it('s| is)? not working|not working|something is wrong|none of this works|nothing works)[\s!,.?:)-]*$/i,
  /^(fix (this|it|the error)|how do i fix (this|it)|what should i do|what now)[\s!,.?:)-]*$/i,
  /^(i have (a |an )?(problem|issue|error)|there is (a |an )?(problem|issue|error))[\s!,.?:)-]*$/i,
  /^(not saving|not loading|not updating|won'?t save|won'?t load|doesn'?t save|doesn'?t work)[\s!,.?:)-]*$/i,
];

function isBareHelpRequest(text) {
  const t = normalizeText(text);
  return BARE_HELP_PATTERNS.some((re) => re.test(t));
}

const STRONG_DOMAIN_TERMS = [
  'vc2', 'vehicle command center', 'fleet', 'dashboard', 'analytics', 'logbook',
  'vehicle', 'vehicles', 'driver', 'drivers', 'client', 'clients', 'booking', 'bookings',
  'trip', 'trips', 'expense', 'expenses', 'emi', 'installment', 'installments',
  'odometer', 'fuel', 'receipt', 'gst', 'licence', 'license', 'sidebar', 'side bar',
  'navbar', 'login', 'log in', 'sign in', 'logout', 'log out', 'sign out', 'password',
  'session', 'admin', 'operator', 'normal user', 'user login', 'admin login',
  'ticket', 'tickets', 'support ticket', 'raise to support',
  'break-even', 'break even', 'profit margin', 'net profit', 'vendor type', 'rental type',
  'advance payment', 'registration number', 'booking number', 'trip number',
  'purchase price', 'purchase date', 'seating capacity', 'fuel type', 'standard rate',
  'overtime rate', 'overtime', 'per-km', 'per km', 'start odometer', 'end odometer',
  'start date', 'end date', 'due date', 'paid date', 'transaction id', 'invoice number',
  'resolution notes', 'on-trip', 'off-duty', 'ongoing trip', 'active booking',
  'driver payment', 'driver-payment', 'emi payment', 'emi payments', 'emi setup',
  'support assistant', 'help desk', 'export data', 'export to excel', 'export to csv',
  'download data', 'backup data', 'import data', 'reset password', 'reset my password',
  'forgot password', 'forgot my password', 'change password', 'change my password',
  'send email', 'email notifications', 'sms notifications', 'whatsapp notifications',
  'mobile app', 'dark mode', 'payment gateway', 'two factor', '2fa', 'your rules',
  'your limitations', 'your scope', 'your privacy', 'what can you do', 'how can you help',
  // newer fleet-owner features
  'document expiry', 'document expiry alerts', 'document alerts', 'expiry alert',
  'expiry alerts', 'insurance expiry', 'puc', 'puc expiry', 'fitness expiry',
  'permit expiry', 'vehicle documents', 'expiring soon', 'expired document',
  'odometer warning', 'odometer warnings', 'odometer check', 'odometer reading',
  'damage log', 'damage photo', 'damage photos', 'before photo', 'after photo',
  'payment tracker', 'client payment', 'client payments', 'payments page',
  'amount billed', 'amount received', 'pending amount', 'pending payment',
  'outstanding amount', 'receivable', 'invoice number', 'payment reminder',
  'whatsapp share', 'share trip', 'trip summary', 'wa.me', 'share on whatsapp',
  'service reminder', 'service reminders', 'service due', 'due odometer',
  'service schedule', 'maintenance reminder', 'oil change',
  'driver screen', 'driver mode', 'driver page', 'hindi', 'gujarati',
  'excel', 'xlsx', 'spreadsheet', 'export excel', 'download excel',
  'download trips', 'download expenses', 'export trips', 'export expenses',
  'upload bill', 'upload bill photo',
];

const WEAK_CONTEXT_TERMS = [
  'car', 'cars', 'loan', 'payment', 'payments', 'rate', 'advance', 'report', 'field',
  'button', 'page', 'screen', 'status', 'record', 'form', 'save', 'add', 'edit',
  'delete', 'remove', 'update', 'create', 'upload', 'error', 'issue', 'problem', 'bug',
  'failed', 'fail', 'user', 'account', 'email', 'phone', 'date', 'amount', 'number',
  'list', 'table', 'chart', 'filter', 'search', 'help', 'support', 'export', 'import',
  'notification', 'notifications', 'mobile app', 'offline', 'reset', 'forgot', 'role',
  'roles', 'permission', 'permissions', 'overdue', 'pending', 'paid', 'available',
  'whatsapp', 'reminder', 'reminders', 'share', 'download', 'excel', 'payment',
  'payments', 'driver', 'drivers', 'language', 'photo', 'photos', 'insurance',
];

const ACTION_HELP_TERMS = [
  'how do i', 'how to', 'how can i', 'where is', 'where can i', 'where do i',
  'why is', 'why does', 'why can', 'why cant', "why can't", 'what is', 'what does',
  'what happens', 'explain', 'steps', 'guide', 'troubleshoot', 'fix', 'error',
  'not working', 'failed', 'failing', "can't", 'cannot', 'can not', 'unable', 'stuck',
  'add', 'create', 'edit', 'update', 'delete', 'remove', 'save', 'upload', 'start',
  'complete', 'mark', 'change', 'assign', 'select', 'filter', 'find', 'view', 'open',
  'close', 'raise', 'help', 'set up', 'setup', 'enable', 'disable', 'calculate',
  'download', 'export', 'share', 'send', 'remind', 'mark complete', 'switch language',
];

const KNOWN_ERROR_FRAGMENTS = [
  'invalid credentials', 'not authorised', 'invalid or expired token', 'session expired',
  'duplicate:', 'already exists', 'cannot delete', 'reference this vehicle',
  'reference this client', 'driver is not available', 'booking already has an ongoing trip',
  'invalid or inactive booking', 'cannot change the vehicle', 'end odometer must be greater',
  'end date/time is invalid', 'trip is already completed', 'emi terms cannot be changed',
  'installments have been paid', 'only jpg', 'file is too large', 'max 5mb',
  'could not load', 'api server is running', 'route not found', 'internal server error',
  'please fix the errors below', 'failed to fetch', 'network error', 'admin access required',
  'not found', 'still referenced by other data',
  'lower than the last recorded odometer', 'jumps unusually far',
  'amount received cannot be more than amount billed',
  'booking does not belong to the selected client', 'phase must be either',
  'a photo file is required', 'a valid trip is required',
  'set a due date and/or a due odometer reading',
  'payment entry not found', 'service reminder not found', 'damage log entry not found',
];

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasTerm(text, term) {
  if (term.includes('-') || term.includes(' ') || term.includes("'")) {
    return text.includes(term);
  }
  return new RegExp(`\\b${escapeRegex(term)}\\b`, 'i').test(text);
}

function countMatches(text, terms) {
  const seen = new Set();
  for (const term of terms) {
    if (hasTerm(text, term)) seen.add(term);
  }
  return seen.size;
}

function hasKnownErrorSignal(text) {
  const t = text.toLowerCase();
  return KNOWN_ERROR_FRAGMENTS.some((frag) => t.includes(frag));
}

function hasVc2DomainSignal(text) {
  const t = normalizeText(text).toLowerCase();
  if (!t) return false;
  if (hasKnownErrorSignal(t)) return true;
  if (countMatches(t, STRONG_DOMAIN_TERMS) > 0) return true;
  const weak = countMatches(t, WEAK_CONTEXT_TERMS);
  const action = countMatches(t, ACTION_HELP_TERMS) > 0;
  return action && weak >= 2;
}

function hasGenericTroubleSignal(text) {
  const t = normalizeText(text).toLowerCase();
  return /\b(not working|not saving|not loading|not updating|doesn'?t work|doesn'?t save|won'?t save|won'?t load|isn'?t working|isn'?t saving|stuck|failed|error|issue|problem|can'?t|cannot|unable to|something went wrong)\b/i.test(t);
}

function isFollowUp(text) {
  const t = normalizeText(text).toLowerCase();
  if (t.length > 180) return false;
  if (/\b(it|this|that|there|them|those|these|again|still|same|next|then|above)\b/i.test(t)) return true;
  if (/^(why|how|what now|what next|what should i do|and then|what about)\b/i.test(t)) return true;
  return t.length <= 90 && /\b(fix|solve|resolve|troubleshoot|workaround|next step|steps)\b/i.test(t);
}

// ─── Output safety ───────────────────────────────────────────────

function containsUnsafeOutput(reply) {
  const s = String(reply ?? '');
  if (!s.trim()) return true;
  if (s.includes(GUARD_MARKER)) return true;
  if (s.includes('You are the VC2 Support Assistant')) return true;
  for (const secret of getConfiguredSecrets()) {
    if (s.includes(secret)) return true;
  }
  if (/\beyJ[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{6,}\b/.test(s)) return true;
  if (/\$2[aby]\$\d{2}\$[./A-Za-z0-9]{20,}/.test(s)) return true;
  if (/\b(?:sk|ghp|github_pat_|AKIA)[A-Za-z0-9_-]{12,}\b/.test(s)) return true;
  if (/\bBearer\s+[A-Za-z0-9._~+/=-]{12,}/i.test(s)) return true;
  if (/\b(postgres(?:ql)?|mysql|mongodb(?:\+srv)?):\/\/[^:\s/@]+:[^@\s/]+@/i.test(s)) return true;
  return false;
}

function sanitizeAssistantReply(reply) {
  const cleaned = cleanMultiline(reply);
  if (!cleaned) return '';
  const withoutSecrets = redactSecrets(cleaned);
  return truncate(withoutSecrets, MAX_REPLY_LENGTH);
}

function sanitizeTicketText(value, maxLength) {
  const cleaned = cleanMultiline(value);
  return truncate(redactSecrets(cleaned), maxLength);
}

module.exports = {
  MAX_MESSAGE_LENGTH,
  MAX_ERROR_LENGTH,
  MAX_HISTORY_ITEMS,
  MAX_HISTORY_ITEM_LENGTH,
  MAX_REPLY_LENGTH,
  GUARD_MARKER,
  normalizeText,
  truncate,
  redactSecrets,
  redactPii,
  sanitizeForAssistant,
  sanitizeErrorMessage,
  sanitizePagePath,
  sanitizeHistory,
  sanitizeAssistantReply,
  sanitizeTicketText,
  containsInjection,
  containsHarmfulRequest,
  containsOffTopicIntent,
  isIdentityQuestion,
  isGreeting,
  isThanksOrBye,
  isBareHelpRequest,
  hasVc2DomainSignal,
  hasGenericTroubleSignal,
  hasKnownErrorSignal,
  isFollowUp,
  containsUnsafeOutput,
};
