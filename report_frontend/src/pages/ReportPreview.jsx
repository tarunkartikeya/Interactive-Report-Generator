import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { reportAPI, feedbackAPI } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  LineChart,
  Line,
} from 'recharts';
import {
  ChevronLeft,
  Database,
  Download,
  FileJson,
  FileText,
  Layers3,
  MessageSquare,
  Server,
  Sparkles,
  Star,
  Table2,
  Terminal,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const extractBlueprint = (contentText) => {
  const marker = 'Export-ready Structured Output:';
  const markerIndex = contentText.indexOf(marker);
  if (markerIndex === -1) return null;

  const jsonText = contentText.slice(markerIndex + marker.length).trim();
  try {
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
};

const downloadFile = (filename, content, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const toCsv = (blueprint, title) => {
  const rows = [
    ['report_title', title],
    ['report_type', blueprint?.reportType || 'General report'],
    ['chart_type', blueprint?.parameters?.chartType || 'Not set'],
    ['input_type', blueprint?.input?.type || 'Not set'],
    ['export_format', blueprint?.export?.format || 'Not set'],
    ['notes', blueprint?.notes || 'Not set'],
  ];

  return rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
};

const parsedDataToCsv = (parsedData) => {
  if (!parsedData) return '';
  const headers = parsedData.headers || [];
  const rows = parsedData.rows || [];
  const headerRow = headers.map(h => `"${String(h || '').replace(/"/g, '""')}"`).join(',');
  const dataRows = rows.map(row => 
    (row || []).map(cell => `"${String(cell !== undefined && cell !== null ? cell : '').replace(/"/g, '""')}"`).join(',')
  );
  return [headerRow, ...dataRows].join('\n');
};

function ReportPreview() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, role } = useAuth();

  useEffect(() => {
    reportAPI.getReportDetails(id, { username: user, role })
      .then((res) => { setData(res.data); setLoading(false); })
      .catch(() => { setError('Unable to locate targeted structural database mappings.'); setLoading(false); });
  }, [id, user, role]);

  const contentText = data?.content?.content || '';
  const blueprint = useMemo(() => extractBlueprint(contentText), [contentText]);
  const narrativeText = blueprint ? contentText.split('Export-ready Structured Output:')[0].trim() : contentText;

  const parsedData = useMemo(() => {
    const rawData = blueprint?.input?.data;
    if (!rawData) return null;
    const trimmed = typeof rawData === 'string' ? rawData.trim() : JSON.stringify(rawData).trim();
    
    // Try JSON parsing
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        const array = Array.isArray(parsed) ? parsed : [parsed];
        if (array.length > 0) {
          const headers = Object.keys(array[0]);
          const rows = array.map(obj => headers.map(h => String(obj[h] !== undefined ? obj[h] : '')));
          return { headers, rows };
        }
      } catch (e) {}
    }
    
    // Try CSV parsing
    try {
      const lines = trimmed.split('\n').map(line => {
        return line.split(',').map(cell => cell.trim().replace(/^"(.*)"$/, '$1'));
      });
      if (lines.length > 0) {
        const headers = lines[0];
        const rows = lines.slice(1).filter(row => row.length > 0 && row.some(cell => cell !== ''));
        return { headers, rows };
      }
    } catch (e) {}
    
    return null;
  }, [blueprint]);

  const trendData = useMemo(() => {
    if (!parsedData || parsedData.rows.length === 0) {
      return [
        { label: 'Start', value: 42 },
        { label: 'Baseline', value: 58 },
        { label: 'Current', value: 74 },
        { label: 'Target', value: 88 },
      ];
    }
    
    let valueColIdx = -1;
    let labelColIdx = 0;
    
    const headersLower = parsedData.headers.map(h => h.toLowerCase());
    const knownNumericHeaders = ['revenue', 'profit', 'amount', 'count', 'quantity', 'value', 'price', 'sales'];
    for (const h of knownNumericHeaders) {
      const idx = headersLower.indexOf(h);
      if (idx !== -1) {
        valueColIdx = idx;
        break;
      }
    }
    
    if (valueColIdx === -1) {
      for (let c = 0; c < parsedData.headers.length; c++) {
        const hasNumbers = parsedData.rows.some(row => {
          const val = Number(row[c]);
          return !isNaN(val) && row[c] !== '';
        });
        if (hasNumbers) {
          valueColIdx = c;
          break;
        }
      }
    }
    
    const dateIdx = headersLower.findIndex(h => h.includes('date') || h.includes('time') || h.includes('label') || h.includes('name') || h.includes('category') || h.includes('item'));
    if (dateIdx !== -1) {
      labelColIdx = dateIdx;
    }
    
    if (valueColIdx !== -1) {
      return parsedData.rows.map(row => {
        const rawVal = Number(row[valueColIdx]);
        const value = isNaN(rawVal) ? 0 : rawVal;
        const label = row[labelColIdx] || 'Item';
        return { label, value };
      });
    }
    
    return parsedData.rows.map((row, idx) => ({
      label: row[labelColIdx] || `Row ${idx + 1}`,
      value: idx + 1
    }));
  }, [parsedData]);

  if (loading) return <div className="text-slate-400 font-mono text-sm animate-pulse p-4">Performing asynchronous multi-service aggregate join operations...</div>;
  if (error || !data) return <div className="text-rose-400 font-mono p-4 border border-rose-900 rounded-lg bg-rose-950/20">{error}</div>;

  const title = data.metadata?.title || 'Generated Report';
  const words = contentText.trim() ? contentText.trim().split(/\s+/) : [];
  const sentences = contentText.split(/[.!?]+/).filter((part) => part.trim().length > 0);
  const paragraphs = contentText.split(/\n+/).filter((part) => part.trim().length > 0);
  const longWords = words.filter((word) => word.replace(/[^a-zA-Z]/g, '').length >= 8);
  const metrics = [
    { name: 'Words', value: words.length },
    { name: 'Sentences', value: sentences.length },
    { name: 'Paragraphs', value: paragraphs.length || 1 },
    { name: 'Long Terms', value: longWords.length },
  ];
  if (parsedData) {
    metrics.push({ name: 'No. of Items', value: parsedData.rows.length });
  }
  const density = [
    { name: 'Core Terms', value: Math.max(words.length - longWords.length, 1), fill: '#ffffff' },
    { name: 'Complex Terms', value: Math.max(longWords.length, 1), fill: '#666666' },
  ];
  const readability = [
    { name: 'Readability', value: Math.min(100, Math.max(24, Math.round(100 - (longWords.length / Math.max(words.length, 1)) * 120))), fill: '#cccccc' },
  ];



  const handleJsonExport = () => {
    const payload = {
      metadata: data.metadata,
      content: data.content,
      blueprint,
    };
    downloadFile(`${title.replace(/\s+/g, '-').toLowerCase()}-${id}.json`, JSON.stringify(payload, null, 2), 'application/json');
  };

  const handleCsvExport = () => {
    const csvContent = parsedData ? parsedDataToCsv(parsedData) : toCsv(blueprint, title);
    downloadFile(`${title.replace(/\s+/g, '-').toLowerCase()}-${id}.csv`, csvContent, 'text/csv');
  };

  const handleTextExport = () => {
    downloadFile(`${title.replace(/\s+/g, '-').toLowerCase()}-${id}.txt`, contentText, 'text/plain');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <Link to="/history" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors">
        <ChevronLeft size={14} /> Back to Report History
      </Link>

      <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
        <div>
          <span className="text-xs font-mono text-blue-400 uppercase tracking-widest block mb-1">Interactive Report Workspace</span>
          <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
          <p className="text-xs text-slate-400 mt-2">Template: {data.metadata?.templateName} | Generated: {new Date(data.metadata?.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleJsonExport} className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-xs font-semibold">
            <FileJson size={15} /> JSON
          </button>
          <button type="button" onClick={handleCsvExport} className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 px-3 py-2 rounded-lg text-xs font-semibold">
            <Table2 size={15} /> CSV
          </button>
          <button type="button" onClick={handleTextExport} className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-semibold">
            <Download size={15} /> Text
          </button>
        </div>
      </div>

      {blueprint && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Report Type</p>
            <p className="text-white font-bold mt-2">{blueprint.reportType}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Chart Type</p>
            <p className="text-white font-bold mt-2">{blueprint.parameters?.chartType || 'N/A'}</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Export Format</p>
            <p className="text-white font-bold mt-2">{blueprint.export?.format || 'N/A'}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_0.42fr] gap-6">
        <div className="bg-white text-slate-900 p-8 lg:p-10 rounded-lg shadow-2xl space-y-8 min-h-[400px]">
          <div className="border-b-2 border-slate-900 pb-6 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900">{title}</h1>
              <p className="text-xs font-mono text-slate-500 mt-1">{data.content?.sectionTitle}</p>
            </div>
            <div className="text-left md:text-right text-xs font-mono text-slate-400">
              <p>Date Generated: {new Date(data.metadata?.createdAt).toLocaleDateString()}</p>
              <p>Export Target: {blueprint?.export?.format || 'Text report'}</p>
            </div>
          </div>

          {/* Conditional Export Format Preview Layout */}
          {(() => {
            const format = (blueprint?.export?.format || 'PDF').toUpperCase();
            
            if (format === 'JSON') {
              const itemsCount = parsedData?.rows?.length || 0;
              return (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 border-b pb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileJson size={18} className="text-blue-600" />
                      <span>JSON Payload Preview ({title.toLowerCase().replace(/\s+/g, '-')}-${id}.json)</span>
                    </div>
                    {itemsCount > 0 && (
                      <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2.5 py-0.5 rounded-full font-mono">
                        {itemsCount} items
                      </span>
                    )}
                  </h3>
                  <div className="bg-slate-950 text-cyan-400 rounded-lg p-5 font-mono text-xs overflow-auto max-h-[500px]">
                    <pre className="whitespace-pre-wrap">{JSON.stringify(blueprint, null, 2)}</pre>
                  </div>
                  {blueprint?.notes && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-sm text-slate-800 font-semibold">
                      <strong>Notes:</strong> {blueprint.notes}
                    </div>
                  )}
                </div>
              );
            }
            
            if (format === 'CSV') {
              const csvContent = parsedData ? parsedDataToCsv(parsedData) : toCsv(blueprint, title);
              const itemsCount = parsedData?.rows?.length || 0;
              return (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 border-b pb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Table2 size={18} className="text-blue-600" />
                      <span>CSV Dataset Preview ({title.toLowerCase().replace(/\s+/g, '-')}-${id}.csv)</span>
                    </div>
                    {itemsCount > 0 && (
                      <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full font-mono">
                        {itemsCount} items
                      </span>
                    )}
                  </h3>
                  <div className="bg-slate-950 text-emerald-400 rounded-lg p-5 font-mono text-xs overflow-auto whitespace-pre max-h-[500px]">
                    {csvContent}
                  </div>
                  {blueprint?.notes && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-sm text-slate-800 font-semibold">
                      <strong>Notes:</strong> {blueprint.notes}
                    </div>
                  )}
                </div>
              );
            }
            
            if (format === 'EXCEL') {
              const itemsCount = parsedData?.rows?.length || 0;
              return (
                <div className="space-y-6">
                  <div className="border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                    <div className="bg-emerald-700 text-white px-4 py-2.5 font-bold text-sm flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Table2 size={16} />
                        <span>{title.replace(/\s+/g, '_')}.xlsx</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {itemsCount > 0 && (
                          <span className="text-xs bg-emerald-600 px-2 py-0.5 rounded font-mono font-semibold">
                            {itemsCount} items
                          </span>
                        )}
                        <span className="text-xs bg-emerald-800 px-2 py-0.5 rounded font-mono font-semibold">Microsoft Excel Sheet</span>
                      </div>
                    </div>
                    
                    {parsedData ? (
                      <div className="overflow-x-auto max-h-[450px]">
                        <table className="w-full text-left border-collapse text-xs font-mono">
                          <thead className="sticky top-0 bg-slate-100 z-10">
                            <tr className="border-b border-slate-200">
                              <th className="p-2 border-r border-slate-200 bg-slate-200 text-center w-8 text-slate-500 font-bold"></th>
                              {parsedData.headers.map((h, i) => (
                                <th key={i} className="p-2 border-r border-slate-200 text-slate-700 font-bold uppercase bg-slate-100">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {parsedData.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="border-b border-slate-100 hover:bg-slate-50">
                                <td className="p-2 border-r border-slate-200 bg-slate-150 text-center text-slate-400 font-bold">{rIdx + 1}</td>
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="p-2 border-r border-slate-200 text-slate-800">{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-8 text-center text-slate-400 text-xs font-mono">
                        No structured table dataset could be parsed from input data.
                        <pre className="mt-3 bg-slate-950 text-slate-300 p-4 rounded text-left overflow-auto max-h-40">{blueprint?.input?.data}</pre>
                      </div>
                    )}
                  </div>
                  
                  {blueprint?.notes && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-sm text-slate-800 font-semibold">
                      <strong>Notes:</strong> {blueprint.notes}
                    </div>
                  )}
                </div>
              );
            }
            
            // Default layout (PDF style print layout)
            return (
              <div className="space-y-8">
                {blueprint && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-slate-200 rounded-lg p-4">
                      <p className="text-xs font-bold uppercase text-slate-500">Chart Type</p>
                      <p className="text-lg font-black text-slate-900 mt-2">{blueprint.parameters?.chartType || 'Chart'}</p>
                    </div>
                    <div className="border border-slate-200 rounded-lg p-4">
                      <p className="text-xs font-bold uppercase text-slate-500">Blueprint Mode</p>
                      <p className="text-lg font-black text-slate-900 mt-2">{blueprint.reportType}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 underline underline-offset-4 decoration-2">Report Narrative</h3>
                  <p className="text-slate-700 leading-relaxed text-sm whitespace-pre-line">{narrativeText}</p>
                </div>

                {blueprint?.notes && (
                  <div className="border-t border-slate-200 pt-8">
                    <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                      <Sparkles size={18} /> Notes
                    </h3>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
                      <p className="text-sm text-slate-800 font-semibold">{blueprint.notes}</p>
                    </div>
                  </div>
                )}

                {blueprint?.input?.data && (
                  <div className="border-t border-slate-200 pt-8">
                    <h3 className="text-lg font-bold text-slate-900 mb-5">Input Data Stream</h3>
                    <div className="bg-slate-950 text-slate-100 rounded-lg p-5">
                      <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-3">
                        {blueprint.input.type}
                      </p>
                      <pre className="text-xs leading-5 whitespace-pre-wrap overflow-auto max-h-72">{blueprint.input.data}</pre>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          <div className="border-t border-slate-200 pt-8">
            <h3 className="text-lg font-bold text-slate-900 mb-5">Report Data Analysis</h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-bold uppercase text-slate-500 mb-3">Content Metrics</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} />
                      <YAxis stroke="#475569" fontSize={10} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#ffffff" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-bold uppercase text-slate-500 mb-3">Term Density</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={density} dataKey="value" nameKey="name" outerRadius={78} label>
                        {density.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="border border-slate-200 rounded-lg p-4">
                <p className="text-xs font-bold uppercase text-slate-500 mb-3">Readability Score</p>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart innerRadius="55%" outerRadius="90%" data={readability} startAngle={90} endAngle={-270}>
                      <RadialBar dataKey="value" cornerRadius={10} background />
                      <Tooltip />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-center text-3xl font-black text-slate-900 font-mono">{readability[0].value}%</p>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 font-mono">
              <Layers3 size={14} className="text-blue-500" />
              <span>Interactive Trend Preview</span>
            </div>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }} />
                  <Line type="monotone" dataKey="value" stroke="#ffffff" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {blueprint && (
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 font-mono">
                <FileText size={14} className="text-emerald-400" />
                <span>Export Schema</span>
              </div>
              <div className="space-y-2">
                {blueprint.export?.schema?.map((field) => (
                  <div key={field} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono">
                    {field}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 font-mono">
              <Terminal size={14} className="text-blue-500" />
              <span>Service Diagnostics</span>
            </div>
            <div className="grid grid-cols-1 gap-4 text-xs font-mono">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-blue-400 font-semibold"><Database size={12} /> SQL Segment</div>
                <p className="text-slate-500">Source Table: generated_reports</p>
                <p className="text-slate-300 truncate">Payload: {JSON.stringify(data.metadata)}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold"><Server size={12} /> Document Segment</div>
                <p className="text-slate-500">Source Collection: report_contents</p>
                <p className="text-slate-300 truncate">Payload: {JSON.stringify(data.content)}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Compliance Review & Feedback Module (Powered by Node.js & MongoDB) */}
      <ReportFeedbackSection reportId={id} />
    </div>
  );
}

function ReportFeedbackSection({ reportId }) {
  const { user, role } = useAuth();
  const [feedbacks, setFeedbacks] = useState([]);
  const [text, setText] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadFeedbacks = async () => {
    try {
      const res = await feedbackAPI.getReportFeedback(reportId);
      setFeedbacks(res.data || []);
    } catch (err) {
      console.error('Failed to retrieve annotations from Node.js service:', err);
    }
  };

  useEffect(() => {
    if (reportId) {
      loadFeedbacks();
    }
  }, [reportId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await feedbackAPI.createFeedback({
        reportId: Number(reportId),
        username: user || 'Anonymous',
        feedbackText: text.trim(),
        rating: Number(rating)
      });
      setText('');
      setRating(5);
      loadFeedbacks();
    } catch (err) {
      setError('Connection to Node.js backend failed. Is the service active?');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (feedbackId) => {
    try {
      await feedbackAPI.deleteFeedback(feedbackId);
      loadFeedbacks();
    } catch (err) {
      console.error('Failed to remove compliance comment:', err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-lg space-y-6">
      <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4">
        <MessageSquare className="text-blue-500" size={18} />
        <h3 className="text-md font-bold text-white uppercase tracking-wider font-mono">
          Report Audits & Feedback (Node.js + MongoDB Microservice)
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Submit Compliance Annotation
          </label>
          <textarea
            required
            rows="3"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Add reviewer notes, validation findings, or suggestions..."
            className="w-full bg-slate-950 border border-slate-850 focus:border-blue-500 rounded-xl p-4 text-xs text-white focus:outline-none transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Rating:</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="text-slate-500 hover:text-yellow-400 transition-colors"
                >
                  <Star
                    size={16}
                    className={star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-700'}
                  />
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition-colors uppercase tracking-[0.15em] font-mono"
          >
            {submitting ? 'Submitting...' : 'Save Annotation'}
          </button>
        </div>
        {error && <p className="text-xs text-rose-400 font-mono">{error}</p>}
      </form>

      <div className="space-y-3 pt-2">
        {feedbacks.length === 0 ? (
          <p className="text-slate-500 text-xs font-mono py-8 text-center border border-dashed border-slate-800 rounded-xl">
            No compliance reviews or annotations found for this report.
          </p>
        ) : (
          feedbacks.map((fb) => (
            <div key={fb._id} className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex gap-4 items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-400">{fb.username}</span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {new Date(fb.createdAt).toLocaleString()}
                  </span>
                  <div className="flex gap-0.5 ml-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={10}
                        className={i < fb.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-800'}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-slate-300 text-xs mt-1 leading-relaxed">{fb.feedbackText}</p>
              </div>

              {(fb.username === user || role === 'ADMIN') && (
                <button
                  type="button"
                  onClick={() => handleDelete(fb._id)}
                  className="text-slate-600 hover:text-rose-400 transition-colors p-1.5 hover:bg-slate-900 rounded-lg"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', background: '#1e1e1e', color: '#ff6b6b', fontFamily: 'monospace', margin: '20px', borderRadius: '8px', border: '1px solid #ff0000', zIndex: 9999, position: 'relative' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 10px 0' }}>React Component Render Failure</h2>
          <p><strong>Error Message:</strong> {this.state.error?.message || String(this.state.error)}</p>
          <pre style={{ background: '#000', padding: '15px', overflow: 'auto', color: '#fff', borderRadius: '4px', marginTop: '10px', fontSize: '11px', whiteSpace: 'pre-wrap' }}>
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function SafeReportPreview() {
  return (
    <ErrorBoundary>
      <ReportPreview />
    </ErrorBoundary>
  );
}

