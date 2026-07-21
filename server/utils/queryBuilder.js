// Fields a client is allowed to sort by. Never pass req.query.sortBy
// straight into .sort() — that's an unvalidated-input surface.
const SORTABLE_FIELDS = ['timestamp', 'severity', 'status', 'actor', 'region'];

const EXACT_MATCH_FIELDS = ['severity', 'status', 'region', 'resourceType', 'actor', 'role'];

function buildFilter(query) {
  const filter = {};

  for (const field of EXACT_MATCH_FIELDS) {
    if (query[field]) {
      filter[field] = query[field];
    }
  }

  if (query.dateFrom || query.dateTo) {
    filter.timestamp = {};
    if (query.dateFrom) filter.timestamp.$gte = new Date(query.dateFrom);
    if (query.dateTo) filter.timestamp.$lte = new Date(query.dateTo);
  }

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  return filter;
}

function buildSort(query) {
  const sortBy = SORTABLE_FIELDS.includes(query.sortBy) ? query.sortBy : 'timestamp';
  const order = query.order === 'asc' ? 1 : -1;
  return { [sortBy]: order };
}

function buildPagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 25, 1), 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

module.exports = { buildFilter, buildSort, buildPagination, SORTABLE_FIELDS };
