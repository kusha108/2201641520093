// controllers/urlController.js
const validator = require('validator');
const { createShortUrl, getAndTrackRedirect, getStats } = require('../services/urlService');
const { logger } = require('../middleware/logger');

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function createShort(req, res, next) {
  try {
    const { url, validity, shortcode } = req.body;

    // Validate URL
    if (!url || typeof url !== 'string' || !validator.isURL(url, { require_protocol: true })) {
      return res.status(400).json({ error: 'Invalid or missing "url". Provide a valid HTTP/HTTPS URL including protocol.' });
    }

    // Validate validity
    let validityMinutes = process.env.DEFAULT_VALIDITY_DAYS * 24 * 60; // default 30 days in minutes
    if (validity !== undefined) {
      if (typeof validity !== 'number' || validity <= 0) {
        return res.status(400).json({ error: '"validity" must be a positive integer number of minutes.' });
      }
      validityMinutes = validity;
    }

    // Validate shortcode if provided
    let customCode = null;
    if (shortcode) {
      if (typeof shortcode !== 'string' || !/^[0-9A-Za-z_-]{3,64}$/.test(shortcode)) {
        return res.status(400).json({ error: 'Invalid "shortcode". Use 3-64 chars: letters, numbers, - or _ allowed.' });
      }
      customCode = shortcode;
    }

    // Create short URL
    const doc = await createShortUrl({ originalUrl: url, validityMinutes, customCode });

    return res.status(201).json({
      shortcode: doc.code,
      shortUrl: `${BASE_URL}/${doc.code}`,
      expiry: doc.expiry || null,
      createdAt: doc.createdAt || null
    });
  } catch (err) {
    if (logger && logger.error) logger.error(err);
    err.status = err.status || 500;
    next(err);
  }
}

async function redirect(req, res, next) {
  try {
    const { shortcode } = req.params;

    const ip = req.ip || req.headers['x-forwarded-for'] || null;
    const referrer = req.get('referer') || null;
    const userAgent = req.get('user-agent') || null;

    const doc = await getAndTrackRedirect(shortcode, { ip, referrer, userAgent });

    return res.redirect(302, doc.originalUrl);
  } catch (err) {
    next(err);
  }
}

async function stats(req, res, next) {
  try {
    const { shortcode } = req.params;
    const data = await getStats(shortcode);

    return res.json({
      shortcode: data.code,
      originalUrl: data.originalUrl,
      shortUrl: `${BASE_URL}/${data.code}`,
      clicks: data.clicks || 0,
      expiry: data.expiry || null,
      createdAt: data.createdAt || null,
      lastAccessedAt: data.lastAccessedAt || null,
      interactions: data.interactions || []
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { createShort, redirect, stats };
