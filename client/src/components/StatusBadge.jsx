const STYLES = {
  Unresolved: 'bg-signal-critical/15 text-signal-critical',
  'In Progress': 'bg-signal-medium/15 text-signal-medium',
  Resolved: 'bg-signal-low/15 text-signal-low',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
        STYLES[status] || 'bg-base-700 text-slate-300'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}
