require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const analyseRoute = require('./routes/analyse');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ['http://localhost:5173', 'https://your-vercel-app.vercel.app'],
  credentials: true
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