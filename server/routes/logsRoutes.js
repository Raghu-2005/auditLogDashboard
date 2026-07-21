const express = require('express');
const router = express.Router();
const { bulkUploadLogs, getLogs, getFacets } = require('../controllers/logsController');
const apiKeyAuth = require('../middleware/apiKeyAuth');

// Writes are gated behind the API key; reads stay open since browsing
// is the dashboard's core function.
router.post('/bulk', apiKeyAuth, bulkUploadLogs);
router.get('/facets', getFacets);
router.get('/', getLogs);

module.exports = router;
