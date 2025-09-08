// models/urlModel.js
const mongoose = require('mongoose');

const InteractionSchema = new mongoose.Schema({
  timestamp: { type: Date, required: true, default: Date.now },
  ip: { type: String },
  referrer: { type: String },
  userAgent: { type: String }
}, { _id: false });

const UrlSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, index: true },
  originalUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  expiryAt: { type: Date, required: true },
  clicks: { type: Number, default: 0 },
  interactions: { type: [InteractionSchema], default: [] },
  meta: { type: mongoose.Schema.Types.Mixed } // for extensibility
});

// TTL index could optionally be set on expiryAt for automatic removal by MongoDB (optional)
UrlSchema.index({ expiryAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Url', UrlSchema);
