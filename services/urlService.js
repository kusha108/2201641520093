// services/urlService.js
const Url = require('../models/urlModel');
const { nanoid } = require('nanoid');
const validator = require('validator');

const DEFAULT_VALIDITY_DAYS = parseInt(process.env.DEFAULT_VALIDITY_DAYS || '30', 10);

// Create a short URL
async function createShortUrl({ originalUrl, validityMinutes, customCode }) {
  if (!validator.isURL(originalUrl, { require_protocol: true })) {
    const err = new Error('Invalid URL');
    err.status = 400;
    throw err;
  }

  // Check custom code for uniqueness
  let code = customCode || nanoid(8);
  if (customCode) {
    const exists = await Url.findOne({ code });
    if (exists) {
      const err = new Error('Custom shortcode already exists');
      err.status = 409;
      throw err;
    }
  }

  // Expiry calculation
  const expiryAt = new Date(Date.now() + (validityMinutes || DEFAULT_VALIDITY_DAYS * 24 * 60) * 60 * 1000);

  const url = new Url({
    originalUrl,
    code,
    expiryAt,
  });

  await url.save();
  return url;
}

// Redirect and track analytics
async function getAndTrackRedirect(code, { ip, referrer, userAgent }) {
  const url = await Url.findOne({ code });
  if (!url) {
    const err = new Error('Shortcode not found');
    err.status = 404;
    throw err;
  }

  // Check if expired
  if (url.expiryAt && url.expiryAt < new Date()) {
    const err = new Error('Shortcode expired');
    err.status = 410;
    throw err;
  }

  // Track interaction
  url.clicks += 1;
  url.interactions.push({ timestamp: new Date(), ip, referrer, userAgent });
  url.lastAccessedAt = new Date();
  await url.save();

  return url;
}

// Get stats
async function getStats(code) {
  const url = await Url.findOne({ code });
  if (!url) {
    const err = new Error('Shortcode not found');
    err.status = 404;
    throw err;
  }

  return url;
}

module.exports = {
  createShortUrl,
  getAndTrackRedirect,
  getStats,
};
