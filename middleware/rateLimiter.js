const rateLimit = require('express-rate-limit'); // must exist
const { logger } = require('./logger');

const windowMinutes = parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES || '15', 10);
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10);

const limiter = rateLimit({
  windowMs: windowMinutes * 60 * 1000,
  max: maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('rate_limit_exceeded', { ip: req.ip, url: req.originalUrl });
    res.status(429).json({ error: 'Too many requests, please try again later.' });
  }
});

module.exports = limiter; // must export the limiter function
