require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const analyseRoute = require('./routes/analyse');

const app = express();
const PORT = process.env.PORT || 5000;

// Render sits behind a proxy. Without this, every visitor shares one IP and the
// rate limiter would block all judges together.
app.set('trust proxy', 1);
app.disable('x-powered-by');

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, '')) // a trailing slash breaks CORS matching
    .filter(Boolean),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json({ limit: '32kb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.RATE_LIMIT_MAX) || 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a few minutes and try again.' },
});

app.use('/api/analyse', limiter, analyseRoute);

app.get('/health', (req, res) =>
  res.json({
    status: 'ok',
    service: 'BriefReady API',
    aiConfigured: Boolean(process.env.GROQ_API_KEY),
    uptimeSeconds: Math.round(process.uptime()),
  })
);

app.get('/', (req, res) => res.json({ service: 'BriefReady API', health: '/health' }));

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request body.' });
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
  console.error('[server] unexpected error:', err?.message || err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ error: 'Unexpected server error.' });
});

process.on('unhandledRejection', (reason) => {
  console.error('[server] unhandled rejection:', reason?.message || reason);
});

app.listen(PORT, () => {
  console.log(`BriefReady server running on port ${PORT}`);
});