// app.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const compression = require('compression');
const cors = require('cors');

// ✅ Correct imports: destructure loggerMiddleware
const { loggerMiddleware, logger } = require('./middleware/logger');
const rateLimiter = require('./middleware/rateLimiter');
const urlRoutes = require('./routes/urlRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Security & performance
app.use(helmet());
app.use(compression());
app.use(cors());

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger middleware
app.use(loggerMiddleware);

// Apply rate limiter only on POST /shorturls route
app.use('/shorturls', rateLimiter);

// Routes
app.use('/', urlRoutes);

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Not Found' });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error(err, { method: req.method, url: req.originalUrl, ip: req.ip });
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error'
  });
});

// Connect DB & start server
async function start() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) throw new Error('MONGO_URI not set in .env');

    await mongoose.connect(mongoUri);
    logger.info('Connected to MongoDB');

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (err) {
    logger.error('Failed to start server: ' + err.message);
    process.exit(1);
  }
}

start();
