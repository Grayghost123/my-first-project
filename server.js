import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || '0.0.0.0';
const DIST_DIR = path.join(__dirname, 'dist');
const DATA_ROOT = process.env.APP_DATA_DIR ? path.resolve(process.env.APP_DATA_DIR) : __dirname;
const DATA_FILE = path.join(DATA_ROOT, 'data.json');
const UPLOADS_DIR = path.join(DATA_ROOT, 'uploads');
const BACKUPS_DIR = path.join(DATA_ROOT, 'backups');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));
app.use('/backups', express.static(BACKUPS_DIR));

const createDefaultData = () => ({
  users: [],
  sessions: [],
  advocates: [],
  cases: [],
  tasks: [],
  billing: []
});

const ensureDirectory = (target) => {
  if (!fs.existsSync(target)) {
    fs.mkdirSync(target, { recursive: true });
  }
};

const createPasswordRecord = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return {
    salt,
    hash,
    algorithm: 'scrypt'
  };
};

const legacyHashPassword = (password) => {
  const salt = crypto.createHash('sha256').update(`cms-salt:${password}`).digest('hex');
  return crypto.scryptSync(password, salt, 64).toString('hex');
};

const setUserPassword = (user, password) => {
  const passwordRecord = createPasswordRecord(password);
  user.password_salt = passwordRecord.salt;
  user.password_hash = passwordRecord.hash;
  user.password_algorithm = passwordRecord.algorithm;
  delete user.password;
};

const verifyPassword = (user, password) => {
  if (user.password_hash && user.password_salt) {
    const hash = crypto.scryptSync(password, user.password_salt, 64).toString('hex');
    return hash === user.password_hash;
  }

  if (user.password) {
    return user.password === legacyHashPassword(password);
  }

  return false;
};

const sanitizeUser = (user, sessions = []) => {
  const userSessions = sessions.filter((item) => item.userId === user.id);
  const latestSession = userSessions
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))[0];

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at,
    last_login_at: latestSession?.created_at || null
  };
};

const initializeStorage = () => {
  ensureDirectory(UPLOADS_DIR);
  ensureDirectory(BACKUPS_DIR);

  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(createDefaultData(), null, 2));
  }

  const data = readData();
  let changed = false;

  for (const user of data.users) {
    if (!user.password_hash || !user.password_salt) {
      if (user.password) {
        const passwordRecord = createPasswordRecord('admin123');
        if (user.email !== 'admin@cms.local') {
          user.password_salt = passwordRecord.salt;
          user.password_hash = legacyHashPassword('admin123');
          user.password_algorithm = 'legacy';
        } else {
          setUserPassword(user, 'admin123');
        }
        delete user.password;
        changed = true;
      }
    }
  }

  if (!data.users.length) {
    const adminUser = {
      id: crypto.randomUUID(),
      name: 'System Admin',
      email: 'admin@cms.local',
      role: 'admin',
      created_at: new Date().toISOString()
    };
    setUserPassword(adminUser, 'admin123');
    data.users.push(adminUser);
    changed = true;
  }

  if (changed) {
    writeData(data);
  }
};

const readData = () => {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return { ...createDefaultData(), ...JSON.parse(raw) };
  } catch (error) {
    return createDefaultData();
  }
};

const writeData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ ...createDefaultData(), ...data }, null, 2));
};

const sanitizeFileName = (value) => value.replace(/[^a-zA-Z0-9._-]/g, '_');

const pruneExpiredSessions = (data) => {
  const now = Date.now();
  const activeSessions = data.sessions.filter((item) => new Date(item.expires_at || 0).getTime() > now);
  if (activeSessions.length !== data.sessions.length) {
    data.sessions = activeSessions;
    writeData(data);
  }
};

const createSession = (data, userId) => {
  const now = new Date();
  const session = {
    token: crypto.randomUUID(),
    userId,
    created_at: now.toISOString(),
    expires_at: new Date(now.getTime() + SESSION_TTL_MS).toISOString()
  };
  data.sessions.push(session);
  return session;
};

const getAuthContext = (req, data) => {
  pruneExpiredSessions(data);
  const token = req.header('x-session-token');
  if (!token) return null;

  const session = data.sessions.find((item) => item.token === token);
  if (!session) return null;

  const user = data.users.find((item) => item.id === session.userId);
  if (!user) return null;

  return { token, session, user };
};

const optionalAuth = (req, res, next) => {
  const data = readData();
  const auth = getAuthContext(req, data);
  req.authData = data;
  req.auth = auth;
  req.user = auth?.user || null;
  next();
};

const requireAuth = (req, res, next) => {
  const data = readData();
  const auth = getAuthContext(req, data);

  if (!auth) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  req.authData = data;
  req.auth = auth;
  req.user = auth.user;
  next();
};

const requireRole = (roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'You are not authorized to perform this action' });
  }
  next();
};

const getCaseById = (data, caseId) => data.cases.find((item) => item.id === caseId);

const buildCasePayload = (body, existingCase = {}) => ({
  case_number: body.case_number ?? existingCase.case_number ?? '',
  title: body.title ?? existingCase.title ?? '',
  description: body.description ?? existingCase.description ?? '',
  hearing_date: body.hearing_date ?? existingCase.hearing_date ?? '',
  type: body.type ?? existingCase.type ?? '',
  status: body.status ?? existingCase.status ?? 'open',
  client_id: body.client_id ?? existingCase.client_id ?? '',
  advocate_id: body.advocate_id ?? existingCase.advocate_id ?? ''
});

const parseUploadContent = (content) => {
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('Document content is required');
  }

  const dataUrlMatch = content.match(/^data:(.+);base64,(.+)$/);
  if (dataUrlMatch) {
    return {
      mimeType: dataUrlMatch[1],
      buffer: Buffer.from(dataUrlMatch[2], 'base64')
    };
  }

  return {
    mimeType: 'application/octet-stream',
    buffer: Buffer.from(content, 'base64')
  };
};

const validatePasswordStrength = (password) => {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  return null;
};

const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

app.post('/api/auth/signup', optionalAuth, (req, res) => {
  const data = req.authData || readData();
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (data.users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'A user with this email already exists' });
  }

  let assignedRole = 'lawyer';
  if (!data.users.length) {
    assignedRole = role === 'admin' ? 'admin' : 'lawyer';
  } else if (req.user?.role === 'admin' && ['admin', 'lawyer'].includes(role)) {
    assignedRole = role;
  }

  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    role: assignedRole,
    created_at: new Date().toISOString()
  };
  setUserPassword(user, password);

  data.users.push(user);
  const session = createSession(data, user.id);
  writeData(data);

  res.status(201).json({
    token: session.token,
    user: sanitizeUser(user, data.sessions)
  });
});

app.post('/api/auth/login', (req, res) => {
  const data = readData();
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = data.users.find((item) => item.email.toLowerCase() === email.toLowerCase().trim());
  if (!user || !verifyPassword(user, password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (user.password_algorithm === 'legacy' || (!user.password_hash && user.password)) {
    setUserPassword(user, password);
  }

  const session = createSession(data, user.id);
  writeData(data);

  res.json({
    token: session.token,
    user: sanitizeUser(user, data.sessions)
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: sanitizeUser(req.user, req.authData.sessions) });
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  const data = req.authData;
  data.sessions = data.sessions.filter((item) => item.token !== req.auth.token);
  writeData(data);
  res.json({ success: true });
});

app.post('/api/auth/change-password', requireAuth, (req, res) => {
  const data = req.authData;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  if (!verifyPassword(req.user, currentPassword)) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  const passwordError = validatePasswordStrength(newPassword);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  const user = data.users.find((item) => item.id === req.user.id);
  setUserPassword(user, newPassword);
  user.updated_at = new Date().toISOString();
  writeData(data);

  res.json({ success: true, user: sanitizeUser(user, data.sessions) });
});

app.get('/api/users', requireAuth, requireRole(['admin']), (req, res) => {
  res.json(req.authData.users.map((user) => sanitizeUser(user, req.authData.sessions)));
});

app.post('/api/users', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (data.users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'A user with this email already exists' });
  }

  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    role: role === 'admin' ? 'admin' : 'lawyer',
    created_at: new Date().toISOString()
  };
  setUserPassword(user, password);
  data.users.push(user);
  writeData(data);

  res.status(201).json(sanitizeUser(user, data.sessions));
});

app.put('/api/users/:id', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  const user = data.users.find((item) => item.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const nextEmail = req.body.email?.toLowerCase().trim();
  if (nextEmail && !validateEmail(nextEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }

  if (nextEmail && data.users.some((item) => item.id !== user.id && item.email.toLowerCase() === nextEmail)) {
    return res.status(409).json({ error: 'A user with this email already exists' });
  }

  user.name = req.body.name?.trim() || user.name;
  user.email = nextEmail || user.email;
  user.role = req.body.role === 'admin' ? 'admin' : req.body.role === 'lawyer' ? 'lawyer' : user.role;
  user.updated_at = new Date().toISOString();
  writeData(data);

  res.json(sanitizeUser(user, data.sessions));
});

app.post('/api/users/:id/reset-password', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  const user = data.users.find((item) => item.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { newPassword } = req.body;
  const passwordError = validatePasswordStrength(newPassword);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  setUserPassword(user, newPassword);
  user.updated_at = new Date().toISOString();
  writeData(data);
  res.json({ success: true });
});

app.delete('/api/users/:id', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  if (req.user.id === req.params.id) {
    return res.status(400).json({ error: 'You cannot delete your own account' });
  }

  const index = data.users.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const deleted = data.users.splice(index, 1)[0];
  data.sessions = data.sessions.filter((item) => item.userId !== deleted.id);
  writeData(data);
  res.json(sanitizeUser(deleted, data.sessions));
});

app.get('/api/system/export', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  const exportPayload = {
    exported_at: new Date().toISOString(),
    exported_by: req.user.email,
    data
  };
  res.json(exportPayload);
});

app.post('/api/system/backup', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  const fileName = `backup-${Date.now()}.json`;
  const target = path.join(BACKUPS_DIR, fileName);
  fs.writeFileSync(target, JSON.stringify({
    backed_up_at: new Date().toISOString(),
    backed_up_by: req.user.email,
    data
  }, null, 2));

  res.status(201).json({
    name: fileName,
    url: `/backups/${fileName}`
  });
});

app.get('/api/reports/summary', requireAuth, (req, res) => {
  const data = req.authData;
  const totalRevenue = (data.billing || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const paidRevenue = (data.billing || [])
    .filter((item) => item.status === 'paid')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  res.json({
    generated_at: new Date().toISOString(),
    users: data.users.length,
    advocates: data.advocates.length,
    cases: {
      total: data.cases.length,
      active: data.cases.filter((item) => ['open', 'active', 'pending'].includes(item.status)).length,
      closed: data.cases.filter((item) => item.status === 'closed').length
    },
    tasks: {
      total: data.tasks.length,
      pending: data.tasks.filter((item) => item.status === 'pending').length,
      in_progress: data.tasks.filter((item) => item.status === 'in_progress').length,
      completed: data.tasks.filter((item) => item.status === 'completed').length
    },
    billing: {
      total_invoices: data.billing.length,
      total_revenue: totalRevenue,
      paid_revenue: paidRevenue,
      pending_revenue: totalRevenue - paidRevenue
    }
  });
});

app.get('/api/advocates', requireAuth, (req, res) => {
  res.json(req.authData.advocates);
});

app.get('/api/advocates/:id', requireAuth, (req, res) => {
  const advocate = req.authData.advocates.find((item) => item.id === req.params.id);
  if (!advocate) {
    return res.status(404).json({ error: 'Advocate not found' });
  }
  res.json(advocate);
});

app.post('/api/advocates', requireAuth, (req, res) => {
  const data = req.authData;
  if (!req.body.full_name?.trim() || !req.body.specialization?.trim()) {
    return res.status(400).json({ error: 'Full name and specialization are required' });
  }

  const newAdvocate = {
    id: crypto.randomUUID(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  data.advocates.push(newAdvocate);
  writeData(data);
  res.status(201).json(newAdvocate);
});

app.put('/api/advocates/:id', requireAuth, (req, res) => {
  const data = req.authData;
  const index = data.advocates.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Advocate not found' });
  }

  data.advocates[index] = {
    ...data.advocates[index],
    ...req.body,
    updated_at: new Date().toISOString()
  };

  writeData(data);
  res.json(data.advocates[index]);
});

app.delete('/api/advocates/:id', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  const index = data.advocates.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Advocate not found' });
  }

  const deleted = data.advocates.splice(index, 1)[0];
  writeData(data);
  res.json(deleted);
});

app.get('/api/cases/recent', requireAuth, (req, res) => {
  const limit = Number.parseInt(req.query.limit, 10) || 5;
  const recentCases = [...req.authData.cases]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, limit);
  res.json(recentCases);
});

app.get('/api/cases', requireAuth, (req, res) => {
  res.json(req.authData.cases);
});

app.get('/api/cases/:id', requireAuth, (req, res) => {
  const caseItem = getCaseById(req.authData, req.params.id);
  if (!caseItem) {
    return res.status(404).json({ error: 'Case not found' });
  }
  res.json(caseItem);
});

app.post('/api/cases', requireAuth, (req, res) => {
  const data = req.authData;
  const payload = buildCasePayload(req.body);

  if (!payload.case_number || !payload.title || !payload.type) {
    return res.status(400).json({ error: 'Case number, title, and type are required' });
  }

  const newCase = {
    id: crypto.randomUUID(),
    ...payload,
    documents: [],
    updates: [
      {
        id: crypto.randomUUID(),
        message: 'Case created',
        status: payload.status,
        created_at: new Date().toISOString(),
        created_by: req.user.name
      }
    ],
    created_at: new Date().toISOString()
  };

  data.cases.push(newCase);
  writeData(data);
  res.status(201).json(newCase);
});

app.put('/api/cases/:id', requireAuth, (req, res) => {
  const data = req.authData;
  const index = data.cases.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Case not found' });
  }

  const existingCase = data.cases[index];
  const updatedCase = {
    ...existingCase,
    ...buildCasePayload(req.body, existingCase),
    updated_at: new Date().toISOString()
  };

  const updateMessage = req.body.update_note?.trim();
  if (updateMessage) {
    updatedCase.updates = [
      ...(existingCase.updates || []),
      {
        id: crypto.randomUUID(),
        message: updateMessage,
        status: updatedCase.status,
        created_at: new Date().toISOString(),
        created_by: req.user.name
      }
    ];
  }

  data.cases[index] = updatedCase;
  writeData(data);
  res.json(updatedCase);
});

app.post('/api/cases/:id/updates', requireAuth, (req, res) => {
  const data = req.authData;
  const caseItem = getCaseById(data, req.params.id);
  if (!caseItem) {
    return res.status(404).json({ error: 'Case not found' });
  }

  const message = req.body.message?.trim();
  if (!message) {
    return res.status(400).json({ error: 'Update message is required' });
  }

  const updateEntry = {
    id: crypto.randomUUID(),
    message,
    status: req.body.status || caseItem.status,
    created_at: new Date().toISOString(),
    created_by: req.user.name
  };

  caseItem.updates = [...(caseItem.updates || []), updateEntry];
  if (req.body.status) {
    caseItem.status = req.body.status;
    caseItem.updated_at = new Date().toISOString();
  }

  writeData(data);
  res.status(201).json(caseItem);
});

app.post('/api/cases/:id/documents', requireAuth, (req, res) => {
  const data = req.authData;
  const caseItem = getCaseById(data, req.params.id);
  if (!caseItem) {
    return res.status(404).json({ error: 'Case not found' });
  }

  const { name, type, size, content } = req.body;
  if (!name || !content) {
    return res.status(400).json({ error: 'Document name and content are required' });
  }

  const { mimeType, buffer } = parseUploadContent(content);
  const caseFolder = path.join(UPLOADS_DIR, 'cases', caseItem.id);
  ensureDirectory(caseFolder);

  const fileName = `${Date.now()}-${sanitizeFileName(name)}`;
  const filePath = path.join(caseFolder, fileName);
  fs.writeFileSync(filePath, buffer);

  const documentRecord = {
    id: crypto.randomUUID(),
    name,
    type: type || mimeType,
    size: size || buffer.length,
    url: `/uploads/cases/${caseItem.id}/${fileName}`,
    uploaded_at: new Date().toISOString(),
    uploaded_by: req.user.name
  };

  caseItem.documents = [...(caseItem.documents || []), documentRecord];
  caseItem.updated_at = new Date().toISOString();
  writeData(data);

  res.status(201).json(caseItem);
});

app.delete('/api/cases/:id/documents/:documentId', requireAuth, (req, res) => {
  const data = req.authData;
  const caseItem = getCaseById(data, req.params.id);
  if (!caseItem) {
    return res.status(404).json({ error: 'Case not found' });
  }

  const documentIndex = (caseItem.documents || []).findIndex((item) => item.id === req.params.documentId);
  if (documentIndex === -1) {
    return res.status(404).json({ error: 'Document not found' });
  }

  const [documentRecord] = caseItem.documents.splice(documentIndex, 1);
  const absolutePath = path.join(__dirname, documentRecord.url.replace(/^\//, ''));
  if (fs.existsSync(absolutePath)) {
    fs.unlinkSync(absolutePath);
  }

  caseItem.updated_at = new Date().toISOString();
  writeData(data);
  res.json(caseItem);
});

app.delete('/api/cases/:id', requireAuth, requireRole(['admin']), (req, res) => {
  const data = req.authData;
  const index = data.cases.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Case not found' });
  }

  const [deletedCase] = data.cases.splice(index, 1);
  const caseFolder = path.join(UPLOADS_DIR, 'cases', deletedCase.id);
  if (fs.existsSync(caseFolder)) {
    fs.rmSync(caseFolder, { recursive: true, force: true });
  }

  writeData(data);
  res.json(deletedCase);
});

app.get('/api/tasks', requireAuth, (req, res) => {
  res.json(req.authData.tasks || []);
});

app.get('/api/tasks/:id', requireAuth, (req, res) => {
  const task = (req.authData.tasks || []).find((item) => item.id === req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

app.post('/api/tasks', requireAuth, (req, res) => {
  const data = req.authData;
  if (!req.body.title?.trim() || !req.body.due_date) {
    return res.status(400).json({ error: 'Task title and due date are required' });
  }

  const newTask = {
    id: crypto.randomUUID(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  data.tasks = data.tasks || [];
  data.tasks.push(newTask);
  writeData(data);
  res.status(201).json(newTask);
});

app.put('/api/tasks/:id', requireAuth, (req, res) => {
  const data = req.authData;
  data.tasks = data.tasks || [];
  const index = data.tasks.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  data.tasks[index] = {
    ...data.tasks[index],
    ...req.body,
    updated_at: new Date().toISOString()
  };

  writeData(data);
  res.json(data.tasks[index]);
});

app.delete('/api/tasks/:id', requireAuth, (req, res) => {
  const data = req.authData;
  data.tasks = data.tasks || [];
  const index = data.tasks.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const deleted = data.tasks.splice(index, 1)[0];
  writeData(data);
  res.json(deleted);
});

app.get('/api/billing', requireAuth, (req, res) => {
  res.json(req.authData.billing || []);
});

app.get('/api/billing/:id', requireAuth, (req, res) => {
  const record = (req.authData.billing || []).find((item) => item.id === req.params.id);
  if (!record) {
    return res.status(404).json({ error: 'Billing record not found' });
  }
  res.json(record);
});

app.post('/api/billing', requireAuth, (req, res) => {
  const data = req.authData;
  if (!req.body.amount || !req.body.date) {
    return res.status(400).json({ error: 'Amount and date are required' });
  }

  const newRecord = {
    id: crypto.randomUUID(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  data.billing = data.billing || [];
  data.billing.push(newRecord);
  writeData(data);
  res.status(201).json(newRecord);
});

app.put('/api/billing/:id', requireAuth, (req, res) => {
  const data = req.authData;
  data.billing = data.billing || [];
  const index = data.billing.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Billing record not found' });
  }

  data.billing[index] = {
    ...data.billing[index],
    ...req.body,
    updated_at: new Date().toISOString()
  };

  writeData(data);
  res.json(data.billing[index]);
});

app.delete('/api/billing/:id', requireAuth, (req, res) => {
  const data = req.authData;
  data.billing = data.billing || [];
  const index = data.billing.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Billing record not found' });
  }

  const deleted = data.billing.splice(index, 1)[0];
  writeData(data);
  res.json(deleted);
});

app.get('/api/stats', requireAuth, (req, res) => {
  const data = req.authData;
  const stats = {
    totalCases: data.cases.length,
    activeCases: data.cases.filter((item) => item.status === 'open' || item.status === 'active').length,
    totalAdvocates: data.advocates.length,
    activeAdvocates: data.advocates.filter((item) => item.status === 'active').length
  };
  res.json(stats);
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));

  // Let the React app handle non-API routes in production deployments.
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/backups')) {
      return next();
    }

    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

initializeStorage();

app.listen(PORT, HOST, () => {
  console.log(`Case Management System backend running on http://${HOST}:${PORT}`);
  console.log(`Data file: ${DATA_FILE}`);
  console.log('Default admin login: admin@cms.local / admin123');
});
