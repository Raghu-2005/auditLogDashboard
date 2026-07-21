import { useEffect, useState, useCallback } from 'react';
import FilterBar from './components/FilterBar';
import SearchBar from './components/SearchBar';
import LogTable from './components/LogTable';
import Pagination from './components/Pagination';
import UploadPanel from './components/UploadPanel';
import { useDebounce } from './hooks/useDebounce';
import { fetchLogs, fetchFacets } from './api/logsApi';

// Reads initial state from the URL so a filtered/sorted/paginated view
// is shareable and survives a refresh.
function readParamsFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    search: params.get('search') || '',
    severity: params.get('severity') || '',
    status: params.get('status') || '',
    region: params.get('region') || '',
    resourceType: params.get('resourceType') || '',
    sortBy: params.get('sortBy') || 'timestamp',
    order: params.get('order') || 'desc',
    page: Number(params.get('page')) || 1,
    limit: Number(params.get('limit')) || 25,
  };
}

export default function App() {
  const [state, setState] = useState(readParamsFromUrl);
  const [searchInput, setSearchInput] = useState(state.search);
  const debouncedSearch = useDebounce(searchInput, 300);

  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [facets, setFacets] = useState({});

  // Keep the search box's debounced value in sync with query state,
  // resetting to page 1 whenever the search term actually changes.
  useEffect(() => {
    setState((s) => (s.search === debouncedSearch ? s : { ...s, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch]);

  // Reflect current state in the URL so the view is shareable/refreshable.
  useEffect(() => {
    const params = new URLSearchParams(
      Object.fromEntries(Object.entries(state).filter(([, v]) => v !== '' && v != null))
    );
    window.history.replaceState(null, '', `?${params.toString()}`);
  }, [state]);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchLogs(state);
      setLogs(result.data);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [state]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    fetchFacets().then(setFacets).catch(() => {});
  }, []);

  const updateFilters = (next) => setState((s) => ({ ...s, ...next, page: 1 }));
  const updateSort = (sortBy, order) => setState((s) => ({ ...s, sortBy, order }));
  const updatePage = (page) => setState((s) => ({ ...s, page }));
  const updateLimit = (limit) => setState((s) => ({ ...s, limit, page: 1 }));

  return (
    <div className="min-h-screen">
      <header className="border-b border-base-700 bg-base-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-signal-teal shadow-[0_0_8px_theme(colors.signal.teal)]" />
          <h1 className="font-display font-semibold text-lg text-slate-100">Audit Log Dashboard</h1>
          <span className="ml-auto text-xs font-mono text-slate-500">
            {total.toLocaleString()} records indexed
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-4">
        <UploadPanel onUploaded={loadLogs} />

        <div className="flex flex-wrap items-center gap-3">
          <SearchBar value={searchInput} onChange={setSearchInput} />
          <FilterBar filters={state} facets={facets} onChange={updateFilters} />
        </div>

        {error && (
          <div className="border border-signal-critical/40 bg-signal-critical/10 text-signal-critical text-sm rounded px-4 py-2">
            {error}
          </div>
        )}

        <LogTable
          logs={logs}
          loading={loading}
          sortBy={state.sortBy}
          order={state.order}
          onSortChange={updateSort}
        />

        <Pagination
          page={state.page}
          totalPages={totalPages}
          total={total}
          limit={state.limit}
          onPageChange={updatePage}
          onLimitChange={updateLimit}
        />
      </main>
    </div>
  );
}
