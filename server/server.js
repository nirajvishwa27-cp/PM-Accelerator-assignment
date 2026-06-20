require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const weatherRoutes = require('./routes/weatherRoutes');
const recordsRoutes = require('./routes/recordsRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Core middleware ---
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || '*',
  })
);
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Basic rate limiting to keep the weather/YouTube/Maps free tiers safe
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, errors: ['Too many requests, please slow down.'] },
});
app.use('/api', apiLimiter);

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Weather API is running', timestamp: new Date().toISOString() });
});

// --- Routes ---
app.use('/api/weather', weatherRoutes);
app.use('/api/records', recordsRoutes);

// --- Error handling (must be last) ---
app.use(notFound);
app.use(errorHandler);

// --- Start server ---
async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Weather API server listening on http://localhost:${PORT}`);
  });
}

start();

module.exports = app;
