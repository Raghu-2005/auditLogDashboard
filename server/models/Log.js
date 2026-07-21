const mongoose = require('mongoose');

const SEVERITY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUS_VALUES = ['Unresolved', 'In Progress', 'Resolved'];

const logSchema = new mongoose.Schema(
  {
    actor: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    resource: { type: String, required: true, trim: true },
    resourceType: { type: String, required: true, trim: true },
    ipAddress: { type: String, required: true, trim: true },
    region: { type: String, required: true, trim: true },
    severity: { type: String, required: true, enum: SEVERITY_LEVELS },
    status: { type: String, required: true, enum: STATUS_VALUES },
    timestamp: { type: Date, required: true },
  },
  { timestamps: true }
);

// Compound index for the dashboard's default view: filter by status,
// newest first. Matches the most common query shape.
logSchema.index({ status: 1, timestamp: -1 });

// Single-field indexes for the other filter dimensions exposed in the UI.
logSchema.index({ severity: 1 });
logSchema.index({ region: 1 });
logSchema.index({ resourceType: 1 });
logSchema.index({ actor: 1 });
logSchema.index({ timestamp: -1 });

// Text index backs the free-text search box without a $regex table scan.
logSchema.index({ actor: 'text', action: 'text', resource: 'text' });

module.exports = mongoose.model('Log', logSchema);
module.exports.SEVERITY_LEVELS = SEVERITY_LEVELS;
module.exports.STATUS_VALUES = STATUS_VALUES;
