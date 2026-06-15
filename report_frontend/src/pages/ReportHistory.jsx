import React, { useEffect, useState } from 'react';
import { reportAPI } from '../services/api';
import { Link } from 'react-router-dom';
import { Eye, Calendar, Trash2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ReportHistory() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const { user, role } = useAuth();

  useEffect(() => {
    reportAPI.getHistory({ username: user, role })
      .then(res => { setReports(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user, role]);

  const handleDelete = async (reportId) => {
    const confirmed = window.confirm('Remove this report from the database?');
    if (!confirmed) return;

    try {
      await reportAPI.deleteReport(reportId, { username: user, role });
      setReports((current) => current.filter((report) => report.id !== reportId));
      setMessage('Report removed successfully.');
    } catch {
      setMessage('Unable to remove the selected report.');
    }
  };

  if (loading) return <div className="text-slate-500 font-mono text-sm animate-pulse">Querying relational table metadata fields...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">System Report History Log</h1>
        <p className="text-sm text-slate-400 mt-1">
          {role === 'USER' ? 'Your personal report workspace from PostgreSQL records' : 'Complete report audit records parsed from PostgreSQL transaction logs'}
        </p>
      </div>

      {message && (
        <div className="p-4 bg-blue-950/40 border border-blue-900 rounded-xl text-sm text-blue-400">
          {message}
        </div>
      )}

      {reports.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
          No generated infrastructure reports discovered within the transactional schema tables.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <th className="p-4 pl-6">System ID</th>
                <th className="p-4">Report Context Title</th>
                <th className="p-4">Template Base Model</th>
                <th className="p-4">Owner Authorization</th>
                <th className="p-4">Timestamp Matrix</th>
                <th className="p-4 text-right pr-6">Action Node</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-850/40 transition-colors">
                  <td className="p-4 pl-6 font-mono text-xs text-slate-500">#{report.id}</td>
                  <td className="p-4 font-semibold text-white">{report.title}</td>
                  <td className="p-4">
                    <span className="bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-400">
                      {report.templateName}
                    </span>
                  </td>
                  <td className="p-4 flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                    <User size={14} />
                    {report.createdBy}
                  </td>
                  <td className="p-4 text-xs font-mono text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={14} />
                      <span>{new Date(report.createdAt).toLocaleString()}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right pr-6">
                    <div className="inline-flex items-center justify-end gap-2">
                      <Link
                        to={`/preview/${report.id}`}
                        className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded-lg text-xs transition-colors"
                      >
                        <Eye size={12} /> Inspect
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(report.id)}
                        className="inline-flex items-center gap-1 bg-rose-950/40 hover:bg-rose-900/50 border border-rose-900 text-rose-300 font-medium px-3 py-1.5 rounded-lg text-xs transition-colors"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
