require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const weatherRoutes = require('./routes/weatherRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'DELETE'],
  })
);

app.use(express.json({ limit: '16kb' }));

// Lightweight IP rate limiter to protect weather API quota
const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60000;
const maxRequests = Number(process.env.RATE_LIMIT_MAX) || 60;
const requestHits = new Map();

const rateLimiter = (req, res, next) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = requestHits.get(ip);

  if (!entry || now > entry.resetAt) {
    requestHits.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }

  entry.count += 1;
  if (entry.count > maxRequests) {
    return res.status(429).json({ message: 'Too many requests. Please try again shortly.' });
  }
  return next();
};

// Periodically purge expired rate-limit entries
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of requestHits.entries()) {
    if (now > entry.resetAt) requestHits.delete(ip);
  }
}, windowMs).unref();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Weather API is running' });
});

app.use('/api/weather', rateLimiter, weatherRoutes);

app.use((err, _req, res, _next) => {
  if (err.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ message: 'Forbidden origin' });
  }
  console.error('Unhandled server error:', err.message);
  return res.status(500).json({ message: 'Internal server error' });
});

const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
};

start();
