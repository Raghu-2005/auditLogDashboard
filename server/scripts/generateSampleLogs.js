// Generates sample-logs.json with 10,000 realistic records, for
// exercising the bulk upload endpoint the way the assignment expects.
const fs = require('fs');
const path = require('path');

const ACTORS = [
  'priya.nair@company.com',
  'arjun.mehta@company.com',
  'lisa.chen@company.com',
  'raghu.dev@company.com',
  'sara.khan@company.com',
];
const ROLES = ['admin', 'editor', 'viewer', 'support'];
const ACTIONS = ['DELETE_USER', 'CREATE_USER', 'UPDATE_ROLE', 'LOGIN_FAILED', 'EXPORT_DATA', 'RESET_PASSWORD'];
const RESOURCE_TYPES = ['USER', 'ROLE', 'REPORT', 'SESSION', 'FILE'];
const REGIONS = ['ap-south-1', 'us-east-1', 'eu-west-1', 'ap-southeast-1'];
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES = ['Unresolved', 'In Progress', 'Resolved'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomIp = () =>
  `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
const randomTimestamp = () => {
  const start = new Date('2025-01-01').getTime();
  const end = new Date('2025-12-31').getTime();
  return new Date(start + Math.random() * (end - start)).toISOString();
};

const RECORD_COUNT = 10000;
const records = Array.from({ length: RECORD_COUNT }, (_, i) => ({
  actor: pick(ACTORS),
  role: pick(ROLES),
  action: pick(ACTIONS),
  resource: `/api/users/${i}`,
  resourceType: pick(RESOURCE_TYPES),
  ipAddress: randomIp(),
  region: pick(REGIONS),
  severity: pick(SEVERITIES),
  status: pick(STATUSES),
  timestamp: randomTimestamp(),
}));

const outputPath = path.join(__dirname, '..', 'sample-logs.json');
fs.writeFileSync(outputPath, JSON.stringify(records, null, 2));
console.log(`Wrote ${RECORD_COUNT} records to ${outputPath}`);
