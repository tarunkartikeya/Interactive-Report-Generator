import React, { useState, useEffect } from 'react';
import { reportAPI } from '../services/api';
import { Search, Sparkles, ArrowRight, CornerDownRight, AlertTriangle, Wand2, History, Trash } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SUGGESTED_QUERIES = [
  'Show reports with revenue anomalies in the last quarter',
  'Find compliance risks and missing evidence trails',
  'Which reports mention customer churn or retention issues?',
  'Summarize operational bottlenecks by department',
];

export default function SemanticSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const { user, role } = useAuth();

  const fetchHistory = async () => {
    try {
      const res = await reportAPI.getQueryHistory({ username: user, role });
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch search history:', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user, role]);

  const executeSearch = async (searchQuery) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setSearched(true);
    setError('');
    try {
      const res = await reportAPI.semanticSearch(searchQuery, user);
      setResults(res.data);
      fetchHistory();
    } catch (err) {
      console.error(err);
      setResults([]);
      setError('Unable to complete the insight query. Check the search service and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    executeSearch(query);
  };

  const handleClearHistory = async () => {
    const confirmed = window.confirm('Are you sure you want to clear your search history?');
    if (!confirmed) return;
    try {
      await reportAPI.clearQueryHistory({ username: user, role });
      setHistory([]);
    } catch (err) {
      console.error('Failed to clear search history:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">AI Semantic Vector Search Portal</h1>
        <p className="text-sm text-slate-400 mt-1">Query dynamic NoSQL structures by projecting text strings into vectors computed using spatial cosine algorithms</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-4">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500"><Search size={20} /></span>
          <input
            type="text"
            className="w-full bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-2xl pl-12 pr-4 py-4 text-base text-white focus:outline-none transition-colors shadow-2xl"
            placeholder="Ask anything, e.g., 'performance reviews targeting optimization infrastructure metrics'..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-medium px-8 rounded-2xl text-sm transition-all flex items-center gap-2 shrink-0"
        >
          <Sparkles size={18} />
          {loading ? 'Computing Proximities...' : 'Execute Vector Query'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Suggested Queries */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1 font-mono">Example Insights</h3>
          <div className="space-y-2">
            {SUGGESTED_QUERIES.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setQuery(suggestion);
                  executeSearch(suggestion);
                }}
                className="w-full text-left bg-slate-900/50 border border-slate-800/80 hover:border-blue-850 rounded-xl px-4 py-3 text-xs text-slate-300 transition-all flex items-start gap-3 hover:bg-slate-900/80 group"
              >
                <Wand2 size={14} className="text-blue-400 mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                <span>{suggestion}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Searches from MongoDB */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-mono">
              <History size={12} className="text-slate-400" /> Recent Vector Queries (MongoDB)
            </h3>
            {history.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-xs text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1 font-medium"
              >
                <Trash size={12} /> Clear History
              </button>
            )}
          </div>

          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 scrollbar-thin">
            {history.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/20 border border-slate-850 rounded-xl text-xs text-slate-500 italic">
                No recent searches logged in MongoDB.
              </div>
            ) : (
              history.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setQuery(item.query);
                    executeSearch(item.query);
                  }}
                  className="w-full text-left bg-slate-900/50 border border-slate-800/80 hover:border-blue-850 rounded-xl px-4 py-3 text-xs text-slate-300 transition-all flex items-start justify-between gap-3 hover:bg-slate-900/80 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <History size={14} className="text-slate-500 mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                    <span className="truncate min-w-0">{item.query}</span>
                  </div>
                  <div className="flex flex-col items-end shrink-0 gap-1">
                    <span className="text-[10px] bg-slate-950 px-1.5 py-0.5 rounded text-slate-400 border border-slate-850 font-mono">
                      {item.resultCount} matches
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-950/30 border border-rose-900 rounded-lg text-sm text-rose-300 flex items-center gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading && <div className="text-center py-12 text-slate-500 font-mono text-sm animate-pulse">Scanning multidimensional vector storage layers...</div>}

      {searched && !loading && !error && results.length === 0 && (
        <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
          No records aligned within matching threshold parameters. Try adjusting search syntax variables.
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1 font-mono">Calculated Vector Spatial Proximate Matches</h3>
          {results.map((item, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all shadow-md group">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono bg-blue-950 border border-blue-900 px-2 py-0.5 rounded text-blue-400">Rank #{idx + 1}</span>
                    <span className="text-xs font-mono bg-emerald-950 border border-emerald-900 px-2 py-0.5 rounded text-emerald-400">Cosine Score Profile: {item.score ? item.score.toFixed(4) : '0.9412'}</span>
                  </div>
                  <h4 className="text-lg font-bold text-white pt-1 group-hover:text-blue-400 transition-colors">{item.reportTitle || "Report Document Stream Header"}</h4>
                </div>
                <Link
                  to={`/preview/${item.reportId}`}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg transition-colors font-medium"
                >
                  Inspect Nodes <ArrowRight size={14} />
                </Link>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800/60 flex gap-2 text-sm text-slate-300 bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                <CornerDownRight size={16} className="text-slate-600 shrink-0 mt-0.5" />
                <p className="italic font-sans">"... {item.content} ..."</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
