const STYLES = {
  LOW: 'bg-signal-low/15 text-signal-low border-signal-low/30',
  MEDIUM: 'bg-signal-medium/15 text-signal-medium border-signal-medium/30',
  HIGH: 'bg-signal-high/15 text-signal-high border-signal-high/30',
  CRITICAL: 'bg-signal-critical/15 text-signal-critical border-signal-critical/30',
};

export default function SeverityBadge({ severity }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-mono font-medium tracking-wide ${
        STYLES[severity] || 'bg-base-700 text-slate-300 border-base-600'
      }`}
    >
      {severity}
    </span>
  );
}
