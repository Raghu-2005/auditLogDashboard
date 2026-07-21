const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Every filter/search/sort/pagination param the dashboard sets is passed
// straight through as a query string — the server owns the query logic.
export async function fetchLogs(params) {
  const query = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
  );
  const res = await fetch(`${BASE_URL}/logs?${query.toString()}`);
  if (!res.ok) throw new Error(`Failed to fetch logs (${res.status})`);
  return res.json();
}

export async function fetchFacets() {
  const res = await fetch(`${BASE_URL}/logs/facets`);
  if (!res.ok) throw new Error(`Failed to fetch filter options (${res.status})`);
  return res.json();
}

export async function bulkUploadLogs(records, apiKey) {
  const res = await fetch(`${BASE_URL}/logs/bulk`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify(records),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
  return data;
}
