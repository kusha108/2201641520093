# URL Shortener Microservice - Design Document

## Overview
Single microservice that creates shortcodes for supplied URLs, redirects requests, and tracks analytics.

## Tech Stack
- Node.js + Express
- MongoDB (Mongoose)
- nanoid for unique code generation
- express-rate-limit for API quota
- Custom logging middleware (logger.js)

## API Endpoints
1. POST /shorturls
   - Body: { url: string (required), validity: integer (minutes, optional), shortcode: string (optional) }
   - Response: { shortcode, shortUrl, expiry, createdAt }
   - Errors: 400 (invalid), 409 (custom shortcode conflict), 500

2. GET /:shortcode
   - Behavior: Redirect (302) to original URL
   - Tracks: timestamp, ip, referrer, userAgent
   - Errors: 404 (not found), 410 (expired)

3. GET /shorturls/:shortcode
   - Returns stats: clicks, expiry, createdAt, lastAccess, interactions[]

## Data Model (Url)
- code (unique)
- originalUrl
- createdAt
- expiryAt
- clicks
- interactions: [{ timestamp, ip, referrer, userAgent }]
- meta (extensible)

## Expiry & Defaults
- Default expiry configurable via DEFAULT_VALIDITY_DAYS (default 30 days)
- Validity provided in minutes overrides default

## Rate Limiting
- Configurable via env: RATE_LIMIT_WINDOW_MINUTES, RATE_LIMIT_MAX_REQUESTS

## Logging
- Externalized logger interface at middleware/logger.js (wraps console but centralizes format)
- All request logs and errors go through logger

## Scalability Notes
- Shortcode uniqueness enforced with unique index and retries (handles race attempts)
- For heavy load: replace in-memory rate limiter and in-process logger with Redis-backed limiter and centralized logging
- Use CDN / caching for redirects where appropriate and to reduce DB writes for high-volume shortcodes (e.g., batch analytics ingestion).

