require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const analyseRoute = require('./routes/analyse');

const app = express();
const PORT = process.env.PORT || 5000;

//fixing of cors error

const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Too many requests. Please wait a few minutes.' }
});

app.use('/api/analyse', limiter);
app.use('/api/analyse', analyseRoute);

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'BriefReady API' }));

app.listen(PORT, () => {
  console.log(`BriefReady server running on port ${PORT}`);
});