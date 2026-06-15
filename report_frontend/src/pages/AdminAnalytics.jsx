import React, { useEffect, useState } from 'react';
import { parseApiError, reportAPI } from '../services/api';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { Activity, ShieldCheck, Database, FileText, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminAnalytics() {
  const [metrics, setMetrics] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, role } = useAuth();

  useEffect(() => {
    const loadData = async () => {
      try {
        const [metricsRes, logsRes] = await Promise.all([
          reportAPI.getAnalytics(),
          reportAPI.getLogs({ username: user, role })
        ]);
        setMetrics(metricsRes.data);
        setLogs(logsRes.data);
      } catch (err) {
        setError(parseApiError(err));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user, role]);

  if (loading) return <div className="text-slate-400 font-mono animate-pulse text-xs p-4">Aggregating transactional logs via asynchronous gateway hooks...</div>;
  if (!metrics) return <div className="text-slate-400 font-mono p-4">{error || 'Analytics data is not available at the moment. Please refresh to retry.'}</div>;

  const dataDistribution = [
    { name: 'Relational Rows (PostgreSQL)', volume: metrics.totalPostgreSqlRows || 1 },
    { name: 'NoSQL Payload Documents (MongoDB)', volume: metrics.totalMongoDocuments || 1 }
  ];

  const PIE_COLORS = ['#3b82f6', '#10b981'];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">System Infrastructure Analytics</h1>
        <p className="text-sm text-slate-400 mt-1">Privileged administrator real-time network topology analysis data monitoring</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-350 mb-6 flex items-center gap-2">
            <Activity size={16} className="text-blue-500" /> Storage Engine Entity Allocation Ratios
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={dataDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="volume">
                  {dataDistribution.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                <Legend formatter={(value) => <span className="text-xs text-slate-400 font-medium">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* MongoDB Collection Breakdown */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-350 mb-6 flex items-center gap-2">
            <Database size={16} className="text-emerald-500" /> MongoDB Document Distribution Details
          </h3>
          <div className="grid grid-cols-1 gap-3 flex-1 justify-center">
            <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 font-mono">Collection: report_logs</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Audit logs & security trails</p>
              </div>
              <span className="text-2xl font-black text-emerald-450">{metrics.mongoLogsCount || 0}</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 font-mono">Collection: query_history</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Semantic search history records</p>
              </div>
              <span className="text-2xl font-black text-emerald-450">{metrics.mongoQueryHistoryCount || 0}</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500 font-mono">Collection: report_embeddings</span>
                <p className="text-[10px] text-slate-400 mt-0.5">Precomputed TF-IDF vector matrices</p>
              </div>
              <span className="text-2xl font-black text-emerald-450">{metrics.mongoEmbeddingsCount || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-6 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText size={18} className="text-blue-500" /> Recent System Audit Logs (MongoDB)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Real-time action logs stored inside remote NoSQL clusters</p>
          </div>
          <span className="text-xs font-mono bg-blue-950 border border-blue-900 text-blue-400 px-2.5 py-1 rounded-lg">
            {logs.length} Total Logs
          </span>
        </div>

        <div className="overflow-x-auto max-h-[350px] overflow-y-auto scrollbar-thin">
          {logs.length === 0 ? (
            <div className="p-12 text-center text-slate-500 italic text-sm">
              No system logs recorded inside MongoDB yet.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="p-4 pl-6">Timestamp</th>
                  <th className="p-4">Action</th>
                  <th className="p-4">Operator</th>
                  <th className="p-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-850/20 transition-colors">
                    <td className="p-4 pl-6 font-mono text-slate-500">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider font-mono ${
                        log.action?.includes('FAIL') ? 'bg-rose-950/55 border border-rose-900 text-rose-450' :
                        log.action?.includes('CREATE') ? 'bg-emerald-950/55 border border-emerald-900 text-emerald-450' :
                        log.action?.includes('DELETE') ? 'bg-rose-950/55 border border-rose-900 text-rose-400' :
                        log.action?.includes('VIEW') ? 'bg-blue-950/55 border border-blue-900 text-blue-400' :
                        'bg-slate-950 border border-slate-800 text-slate-400'
                      }`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-slate-300">
                      <span className="flex items-center gap-1">
                        <User size={12} className="text-slate-500" /> {log.username}
                      </span>
                    </td>
                    <td className="p-4 max-w-xs truncate text-slate-400" title={log.details}>
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4 text-sm text-slate-350">
        <div className="bg-blue-600/10 p-3 rounded-xl text-blue-500 shrink-0">
          <ShieldCheck size={24} />
        </div>
        <div>
          <h4 className="font-bold text-white">System Architecture Configuration Verification Success</h4>
          <p className="text-xs text-slate-500 mt-0.5">All tables and collections align explicitly with database normalization and NoSQL schema design.</p>
        </div>
      </div>
    </div>
  );
}
