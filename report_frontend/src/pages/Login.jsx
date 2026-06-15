import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI, parseApiError } from '../services/api';
import { CheckCircle2, KeyRound, ShieldAlert, UserCheck } from 'lucide-react';

export default function Login() {
  const location = useLocation();
  const [username, setUsername] = useState(location.state?.username || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await authAPI.login(username, password);
      const account = response.data;
      const { access_token, user_name, role } = account;
      
      setIsExiting(true);
      setTimeout(() => {
        login(user_name, access_token, role, account);
        navigate('/dashboard');
      }, 550);
    } catch (err) {
      setError(parseApiError(err) || 'Invalid PostgreSQL authentication handshake.');
      setLoading(false);
    }
  };

  return (
    <div className={`aurora-shell min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10 ${isExiting ? 'portal-gate-open' : ''}`}>
      <div className="plasma-stage">
        <span className="plasma-particle" style={{ '--x': '-300px', '--y': '-300px' }} />
        <span className="plasma-particle" style={{ '--x': '300px', '--y': '-300px' }} />
        <span className="plasma-particle" style={{ '--x': '-300px', '--y': '300px' }} />
        <span className="plasma-particle" style={{ '--x': '300px', '--y': '300px' }} />
        <span className="plasma-particle" style={{ '--x': '0px', '--y': '-400px' }} />
      </div>
      <div className={`portal-card max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-2xl ${isExiting ? 'is-exiting' : ''}`}>
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 bg-blue-600/10 flex items-center justify-center rounded-2xl text-blue-500 mb-4">
            <KeyRound size={24} />
          </div>
          <p className="text-[11px] uppercase tracking-[0.45em] text-slate-500 mb-2">interactive gateway</p>
          <h2 className="text-3xl font-black text-white tracking-tight neon-word">Enterprise Infrastructure</h2>
          <p className="text-sm text-slate-400 mt-2">Enter the plasma console and control your report engines</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-950/30 border border-rose-900 rounded-xl flex items-start gap-3 text-rose-400 text-sm">
            <ShieldAlert size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {location.state?.signupSuccess && (
          <div className="mb-6 p-4 bg-emerald-950/30 border border-emerald-900 rounded-xl flex items-start gap-3 text-emerald-400 text-sm">
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
            <span>Account created successfully. Authenticate with the same username and security key.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500"><UserCheck size={18} /></span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Security Key</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-3 text-sm text-white focus:outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold py-3 rounded-xl text-sm transition-colors mt-2 uppercase tracking-[0.2em]"
          >
            {loading ? 'Executing Secure Handshake...' : 'Enter'}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-800 text-center">
          <p className="text-sm text-slate-400">
            Need a control profile?{' '}
            <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-semibold">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
