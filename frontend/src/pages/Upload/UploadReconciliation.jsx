import { useState } from 'react';
import { Link } from 'react-router-dom';
import { reconApi } from '../../api/reconApi';

const UploadReconciliation = () => {
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const run = async (request, fallback) => {
    setBusy(true);
    setResult(null);
    try {
      const res = await request();
      setResult({ ok: true, text: res.data.message });
    } catch (err) {
      setResult({ ok: false, text: err.response?.data?.error || fallback });
    } finally {
      setBusy(false);
    }
  };

  const handleUpload = () => {
    const form = new FormData();
    files.forEach((file) => form.append('files', file));
    run(() => reconApi.upload(form), 'Upload failed');
  };

  const handleClear = () => {
    if (window.confirm('Delete all uploaded payment and PO data?')) {
      run(reconApi.clear, 'Could not clear data');
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="nm-glass p-6">
        <h1 className="text-lg font-bold text-white mb-1">Upload Payment &amp; PO Files</h1>
        <p className="text-xs text-blue-100 mb-4">Select all the Excel files together (up to 10).</p>

        <input
          type="file"
          multiple
          accept=".xlsx,.xls"
          onChange={(e) => setFiles([...e.target.files])}
          className="nm-input block w-full p-2 text-xs mb-3"
        />
        <ul className="text-xs text-blue-100 mb-4 space-y-1">
          {files.map((f) => <li key={f.name} className="break-all">{f.name}</li>)}
        </ul>

        <button onClick={handleUpload} disabled={!files.length || busy} className="nm-btn w-full py-2.5 text-sm disabled:opacity-40">
          {busy ? 'Please wait...' : 'Upload'}
        </button>
        <button onClick={handleClear} disabled={busy} className="mt-3 w-full text-xs text-rose-300 underline">
          Clear all data
        </button>

        {result && (
          <p className={`mt-4 text-sm ${result.ok ? 'text-emerald-300' : 'text-rose-300'}`}>
            {result.text}{' '}
            {result.ok && <Link to="/reconciliation" className="underline">View report</Link>}
          </p>
        )}
      </div>
    </div>
  );
};

export default UploadReconciliation;