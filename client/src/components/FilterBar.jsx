const SELECT_CLASS =
  'bg-base-800 border border-base-600 rounded px-2.5 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-signal-teal/50 focus:border-signal-teal/50';

export default function FilterBar({ filters, facets, onChange }) {
  const update = (field, value) => onChange({ ...filters, [field]: value });

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        className={SELECT_CLASS}
        value={filters.severity}
        onChange={(e) => update('severity', e.target.value)}
      >
        <option value="">All severities</option>
        {(facets.severity || []).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>

      <select
        className={SELECT_CLASS}
        value={filters.status}
        onChange={(e) => update('status', e.target.value)}
      >
        <option value="">All statuses</option>
        {(facets.status || []).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>

      <select
        className={SELECT_CLASS}
        value={filters.region}
        onChange={(e) => update('region', e.target.value)}
      >
        <option value="">All regions</option>
        {(facets.region || []).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>

      <select
        className={SELECT_CLASS}
        value={filters.resourceType}
        onChange={(e) => update('resourceType', e.target.value)}
      >
        <option value="">All resource types</option>
        {(facets.resourceType || []).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>

      {(filters.severity || filters.status || filters.region || filters.resourceType) && (
        <button
          onClick={() => onChange({ ...filters, severity: '', status: '', region: '', resourceType: '' })}
          className="text-xs text-slate-400 hover:text-signal-teal transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
