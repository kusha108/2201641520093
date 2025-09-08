// logger.js
const util = require('util');

const levels = {
  info: 'INFO',
  warn: 'WARN',
  error: 'ERROR',
  debug: 'DEBUG'
};

const logger = {
  info: (msg, meta = {}) => {
    console.log(JSON.stringify({ level: levels.info, message: typeof msg === 'string' ? msg : util.inspect(msg), meta, timestamp: new Date().toISOString() }));
  },
  warn: (msg, meta = {}) => { console.warn(JSON.stringify({ level: levels.warn, message: typeof msg === 'string' ? msg : util.inspect(msg), meta, timestamp: new Date().toISOString() })); },
  error: (msg, meta = {}) => { console.error(JSON.stringify({ level: levels.error, message: typeof msg === 'string' ? msg : (msg.stack || util.inspect(msg)), meta, timestamp: new Date().toISOString() })); },
  debug: (msg, meta = {}) => { console.debug(JSON.stringify({ level: levels.debug, message: typeof msg === 'string' ? msg : util.inspect(msg), meta, timestamp: new Date().toISOString() })); }
};

// ✅ This is the actual middleware function
function loggerMiddleware(req, res, next) {
  const start = Date.now();
  logger.info('incoming_request', { method: req.method, url: req.originalUrl, ip: req.ip });
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('request_end', { method: req.method, url: req.originalUrl, ip: req.ip, status: res.statusCode, durationMs: duration });
  });
  next();
}

module.exports = { logger, loggerMiddleware };
