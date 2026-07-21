import SeverityBadge from './SeverityBadge';
import StatusBadge from './StatusBadge';

const COLUMNS = [
  { key: 'timestamp', label: 'Timestamp', sortable: true },
  { key: 'actor', label: 'Actor', sortable: true },
  { key: 'action', label: 'Action', sortable: false },
  { key: 'resource', label: 'Resource', sortable: false },
  { key: 'region', label: 'Region', sortable: true },
  { key: 'severity', label: 'Severity', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
];

export default function LogTable({ logs, loading, sortBy, order, onSortChange }) {
  const handleSort = (key) => {
    if (sortBy === key) {
      onSortChange(key, order === 'asc' ? 'desc' : 'asc');
    } else {
      onSortChange(key, 'desc');
    }
  };

  return (
    <div className="overflow-x-auto border border-base-700 rounded-lg">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-base-800 text-left text-xs uppercase tracking-wider text-slate-400">
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable && handleSort(col.key)}
                className={`px-4 py-3 font-medium select-none whitespace-nowrap ${
                  col.sortable ? 'cursor-pointer hover:text-signal-teal' : ''
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {sortBy === col.key && <span className="text-signal-teal">{order === 'asc' ? '↑' : '↓'}</span>}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-base-800">
          {loading && (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-8 text-center text-slate-500">
                Loading logs...
              </td>
            </tr>
          )}

          {!loading && logs.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-8 text-center text-slate-500">
                No logs match the current filters.
              </td>
            </tr>
          )}

          {!loading &&
            logs.map((log) => (
              <tr key={log._id} className="hover:bg-base-800/60 transition-colors">
                <td className="px-4 py-2.5 font-mono text-xs text-slate-400 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-2.5 whitespace-nowrap">{log.actor}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-300 whitespace-nowrap">{log.action}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-slate-400 whitespace-nowrap">{log.resource}</td>
                <td className="px-4 py-2.5 whitespace-nowrap">{log.region}</td>
                <td className="px-4 py-2.5">
                  <SeverityBadge severity={log.severity} />
                </td>
                <td className="px-4 py-2.5">
                  <StatusBadge status={log.status} />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
