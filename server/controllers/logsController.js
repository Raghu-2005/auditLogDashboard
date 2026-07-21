const Log = require('../models/Log');
const { buildFilter, buildSort, buildPagination } = require('../utils/queryBuilder');

const MAX_BULK_SIZE = 20000;

// POST /api/logs/bulk
// Accepts a JSON array of log records and inserts them in one request.
// ordered: false so a handful of malformed records don't abort the batch.
const bulkUploadLogs = async (req, res, next) => {
  try {
    const records = req.body;

    if (!Array.isArray(records)) {
      return res.status(400).json({ error: 'Request body must be a JSON array of log records' });
    }

    if (records.length === 0) {
      return res.status(400).json({ error: 'Request body is an empty array' });
    }

    if (records.length > MAX_BULK_SIZE) {
      return res.status(413).json({
        error: `Too many records in one request (max ${MAX_BULK_SIZE}, got ${records.length})`,
      });
    }

    let insertedCount = 0;
    let failedCount = 0;
    let sampleErrors = [];

    try {
      const result = await Log.insertMany(records, { ordered: false });
      insertedCount = result.length;
    } catch (bulkErr) {
      // insertMany with ordered:false throws a BulkWriteError that still
      // carries the documents that succeeded before/around the failures.
      insertedCount = bulkErr.insertedDocs ? bulkErr.insertedDocs.length : 0;
      const writeErrors = bulkErr.writeErrors || [];
      failedCount = records.length - insertedCount;
      sampleErrors = writeErrors.slice(0, 5).map((e) => ({
        index: e.index,
        message: e.errmsg || e.err?.errmsg || 'Validation failed',
      }));
    }

    res.status(201).json({
      message: 'Bulk upload processed',
      received: records.length,
      inserted: insertedCount,
      failed: failedCount,
      sampleErrors,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/logs
// All filtering, searching, sorting, and pagination happens server-side.
const getLogs = async (req, res, next) => {
  try {
    const filter = buildFilter(req.query);
    const sort = buildSort(req.query);
    const { page, limit, skip } = buildPagination(req.query);

    const [data, total] = await Promise.all([
      Log.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Log.countDocuments(filter),
    ]);

    res.json({
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/logs/facets
// Returns the distinct values currently in the collection for each filter
// dimension, so the frontend's dropdowns reflect real data instead of a
// hardcoded list.
const getFacets = async (req, res, next) => {
  try {
    const [severity, status, region, resourceType] = await Promise.all([
      Log.distinct('severity'),
      Log.distinct('status'),
      Log.distinct('region'),
      Log.distinct('resourceType'),
    ]);

    res.json({ severity, status, region, resourceType });
  } catch (err) {
    next(err);
  }
};

module.exports = { bulkUploadLogs, getLogs, getFacets };
