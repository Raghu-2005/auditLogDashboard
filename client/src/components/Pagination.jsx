export default function Pagination({ page, totalPages, total, limit, onPageChange, onLimitChange }) {
  return (
    <div className="flex items-center justify-between text-sm text-slate-400 py-3">
      <div className="font-mono text-xs">
        {total.toLocaleString()} records &middot; page {page} of {totalPages}
      </div>

      <div className="flex items-center gap-3">
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="bg-base-800 border border-base-600 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-signal-teal/50"
        >
          {[10, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n} / page
            </option>
          ))}
        </select>

        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-2.5 py-1 rounded border border-base-600 disabled:opacity-30 disabled:cursor-not-allowed hover:border-signal-teal/50 transition-colors"
        >
          Prev
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-2.5 py-1 rounded border border-base-600 disabled:opacity-30 disabled:cursor-not-allowed hover:border-signal-teal/50 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}
