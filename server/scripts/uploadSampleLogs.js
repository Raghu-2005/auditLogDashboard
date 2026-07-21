// Reads sample-logs.json and POSTs it to /api/logs/bulk in one request,
// matching the assignment's "10,000 records in a single request" spec.
require('dotenv').config();
const fs = require('fs');
const path = require('path');

async function main() {
  const filePath = path.join(__dirname, '..', 'sample-logs.json');
  if (!fs.existsSync(filePath)) {
    console.error('sample-logs.json not found — run generateSampleLogs.js first');
    process.exit(1);
  }

  const records = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const baseUrl = process.env.API_BASE_URL || 'http://localhost:5000/api';

  const response = await fetch(`${baseUrl}/logs/bulk`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.API_KEY,
    },
    body: JSON.stringify(records),
  });

  const result = await response.json();
  console.log(`Status: ${response.status}`);
  console.log(result);
}

main().catch((err) => {
  console.error('Upload failed:', err.message);
  process.exit(1);
});
