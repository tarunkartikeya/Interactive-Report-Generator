import React, { useEffect, useState } from 'react';
import { reportAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { BadgeCheck, Building2, Layers, Mail, Shield, TrendingUp, Cpu, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEFAULT_DASHBOARD_CONFIG = {
  templateCount: 0,
  totalReports: 0,
};

export default function Dashboard() {
  const [config, setConfig] = useState(DEFAULT_DASHBOARD_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { profile, user, role } = useAuth();

  useEffect(() => {
    reportAPI.getDashboardConfig({ username: user, role })
      .then((res) => {
        setConfig(res.data || DEFAULT_DASHBOARD_CONFIG);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [user, role]);

  if (loading) return <div className="text-slate-400 animate-pulse text-sm font-mono p-4">Loading operational cluster metrics...</div>;

  const chartData = [
    { name: 'Templates', count: config.templateCount },
    { name: 'Reports Total', count: config.totalReports }
  ];

  const pipelineTimeline = [
    { execution: 'Run Alpha', volume: 400 },
    { execution: 'Run Beta', volume: 700 },
    { execution: 'Run Gamma', volume: 550 },
    { execution: 'Run Delta', volume: 900 }
  ];

  const activeProfile = profile || {
    username: user,
    fullName: user,
    email: 'Not provided',
    role,
    department: 'REPORTING',
    accessLevel: 'STANDARD',
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Operations Matrix</h1>
          <p className="text-sm text-slate-400 mt-1">Active cluster status, system components data telemetry mappings</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs font-mono text-emerald-400">
          <Server size={14} className="animate-bounce" />
          <span>CLUSTER STATUS: ONLINE</span>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Logged In Profile</p>
            <h2 className="text-2xl font-bold text-white mt-1">{activeProfile.fullName}</h2>
            <p className="text-sm text-slate-400 mt-1 font-mono">@{activeProfile.username}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1 lg:max-w-3xl">
            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-slate-400 mb-1"><Mail size={14} /><span className="text-xs uppercase font-semibold">Email</span></div>
              <p className="text-sm text-slate-100 truncate">{activeProfile.email}</p>
            </div>
            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-slate-400 mb-1"><Shield size={14} /><span className="text-xs uppercase font-semibold">Role</span></div>
              <p className="text-sm text-blue-400 font-mono">{activeProfile.role}</p>
            </div>
            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-slate-400 mb-1"><Building2 size={14} /><span className="text-xs uppercase font-semibold">Department</span></div>
              <p className="text-sm text-slate-100 font-mono">{activeProfile.department}</p>
            </div>
            <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-3">
              <div className="flex items-center gap-2 text-slate-400 mb-1"><BadgeCheck size={14} /><span className="text-xs uppercase font-semibold">Access</span></div>
              <p className="text-sm text-emerald-400 font-mono">{activeProfile.accessLevel}</p>
            </div>
          </div>
        </div>
        {error && (
          <div className="mt-6 p-4 bg-amber-950/20 border border-amber-700 rounded-xl text-amber-300 text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute right-4 bottom-2 text-slate-800/60"><Layers size={80} /></div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Layout Templates</p>
          <p className="text-4xl font-bold text-white mt-2 font-mono">{config.templateCount}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute right-4 bottom-2 text-slate-800/60"><TrendingUp size={80} /></div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{role === 'USER' ? 'Your Reports' : 'Visible Report Records'}</p>
          <p className="text-4xl font-bold text-blue-500 mt-2 font-mono">{config.totalReports}</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute right-4 bottom-2 text-slate-800/60"><Cpu size={80} /></div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Execution Node Engine</p>
          <p className="text-sm font-bold text-emerald-400 mt-4 bg-emerald-950/40 border border-emerald-900 px-3 py-1.5 rounded-lg inline-block font-mono">FASTAPI GATEWAY CONTEXT</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-6">Database Structural Densities</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300 mb-6">Pipeline Real-time Telemetry Ingestion</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pipelineTimeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="execution" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                <Line type="monotone" dataKey="volume" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
