import { useState } from 'react';
import { bulkUploadLogs } from '../api/logsApi';

export default function UploadPanel({ onUploaded }) {
  const [open, setOpen] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [fileName, setFileName] = useState('');
  const [records, setRecords] = useState(null);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    setStatus(null);

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setRecords(Array.isArray(parsed) ? parsed : null);
        if (!Array.isArray(parsed)) {
          setStatus({ error: 'File must contain a JSON array of log records' });
        }
      } catch {
        setStatus({ error: 'Could not parse file as JSON' });
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = async () => {
    if (!records) return;
    setSubmitting(true);
    setStatus(null);
    try {
      const result = await bulkUploadLogs(records, apiKey);
      setStatus({ success: result });
      onUploaded?.();
    } catch (err) {
      setStatus({ error: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border border-base-700 rounded-lg bg-base-800/40">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-slate-200"
      >
        Bulk upload logs
        <span className="text-slate-500">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-base-700 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="password"
              placeholder="API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="bg-base-800 border border-base-600 rounded px-2.5 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-signal-teal/50"
            />
            <label className="px-3 py-1.5 text-sm rounded border border-base-600 cursor-pointer hover:border-signal-teal/50 transition-colors">
              Choose JSON file
              <input type="file" accept=".json" onChange={handleFile} className="hidden" />
            </label>
            {fileName && <span className="text-xs text-slate-400 font-mono">{fileName}</span>}
          </div>

          <button
            onClick={handleSubmit}
            disabled={!records || !apiKey || submitting}
            className="px-4 py-1.5 text-sm font-medium rounded bg-signal-teal/20 text-signal-teal border border-signal-teal/40 hover:bg-signal-teal/30 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Uploading...' : `Upload ${records ? records.length.toLocaleString() : ''} records`}
          </button>

          {status?.success && (
            <p className="text-xs text-signal-low font-mono">
              Inserted {status.success.inserted} / {status.success.received} records
              {status.success.failed > 0 && ` — ${status.success.failed} failed`}
            </p>
          )}
          {status?.error && <p className="text-xs text-signal-critical font-mono">{status.error}</p>}
        </div>
      )}
    </div>
  );
}
