import React, { useEffect, useMemo, useState } from 'react';
import { parseApiError, reportAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  ClipboardList,
  Database,
  FileText,
  FileUp,
  LineChart,
  Link2,
  Save,
  Sparkles,
  Table2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const REPORT_TYPES = [
  {
    id: 'summary',
    name: 'Summary Report',
    icon: BarChart3,
    description: 'A simple overview of the selected data.',
  },
  {
    id: 'chart',
    name: 'Chart Report',
    icon: LineChart,
    description: 'A report focused on visual charts.',
  },
  {
    id: 'table',
    name: 'Table Report',
    icon: Table2,
    description: 'A report focused on structured table output.',
  },
];

const DATA_SOURCES = [
  'Sales Data',
  'Customer Data',
  'Inventory Data',
  'Finance Data',
  'Employee Data',
];

const TIME_PERIODS = ['Last 7 days', 'Last 30 days', 'This month', 'This year'];
const METRICS = ['Revenue', 'Count', 'Quantity', 'Profit'];
const GROUPING_FIELDS = ['Date', 'Category', 'Region', 'Department'];
const CHART_TYPES = ['Bar Chart', 'Line Chart', 'Pie Chart', 'Table'];
const EXPORT_FORMATS = ['PDF', 'Excel', 'CSV', 'JSON'];
const INPUT_TYPES = ['Sample Data', 'Manual Entry', 'CSV Data', 'JSON Data', 'JSON Link', 'File Upload'];

const SAMPLE_DATA = `Date,Category,Region,Revenue
2026-01-01,Laptop,North,50000
2026-01-02,Phone,South,30000
2026-01-03,Tablet,West,22000`;

export default function ReportGenerator() {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [title, setTitle] = useState('');
  const [reportType, setReportType] = useState(REPORT_TYPES[0].id);
  const [dataSource, setDataSource] = useState(DATA_SOURCES[0]);
  const [timePeriod, setTimePeriod] = useState(TIME_PERIODS[1]);
  const [groupBy, setGroupBy] = useState(GROUPING_FIELDS[0]);
  const [metric, setMetric] = useState(METRICS[0]);
  const [chartType, setChartType] = useState(CHART_TYPES[0]);
  const [exportFormat, setExportFormat] = useState(EXPORT_FORMATS[0]);
  const [inputType, setInputType] = useState(INPUT_TYPES[0]);
  const [inputData, setInputData] = useState(SAMPLE_DATA);
  const [jsonUrl, setJsonUrl] = useState('');
  const [fetchingJson, setFetchingJson] = useState(false);
  const [notes, setNotes] = useState('Generate a clear report summary.');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    reportAPI.getTemplates()
      .then((res) => {
        setTemplates(res.data);
        if (res.data.length > 0) setSelectedTemplate(res.data[0].id);
      })
      .catch((err) => setMessage(parseApiError(err)));
  }, []);

  const selectedReportType = REPORT_TYPES.find((type) => type.id === reportType) || REPORT_TYPES[0];

  const structuredOutput = useMemo(() => ({
    reportType: selectedReportType.name,
    parameters: {
      chartType,
    },
    input: {
      type: inputType,
      sourceUrl: inputType === 'JSON Link' ? jsonUrl : '',
      data: inputData,
    },
    export: {
      format: exportFormat,
      schema: ['chartType', 'inputData', 'notes'],
    },
    notes,
  }), [chartType, exportFormat, inputData, inputType, jsonUrl, notes, selectedReportType.name]);

  const reportBody = useMemo(() => {
    return [
      `Report Type: ${structuredOutput.reportType}`,
      `Chart Type: ${structuredOutput.parameters.chartType}`,
      `Input Type: ${structuredOutput.input.type}`,
      structuredOutput.input.sourceUrl ? `JSON Link: ${structuredOutput.input.sourceUrl}` : '',
      `Export Target: ${structuredOutput.export.format}`,
      '',
      'Input Data:',
      structuredOutput.input.data || 'No data provided.',
      '',
      'Notes:',
      structuredOutput.notes,
      '',
      'Export-ready Structured Output:',
      JSON.stringify(structuredOutput, null, 2),
    ].join('\n');
  }, [structuredOutput]);

  const handleAssemble = async (e) => {
    e.preventDefault();
    console.log('handleAssemble called', { title, selectedTemplate });
    if (!title || !selectedTemplate) {
      const errMsg = `Add a title and template before generating the report. (Title: "${title || 'empty'}", Template: "${selectedTemplate || 'empty'}")`;
      setMessage(errMsg);
      alert(errMsg);
      return;
    }


    setLoading(true);
    setMessage('');
    try {
      const payload = {
        title,
        templateId: parseInt(selectedTemplate),
        sectionTitle: `${selectedReportType.name}: ${chartType} Format`,
        content: reportBody,
        createdBy: user,
      };
      console.log('Sending payload to backend:', payload);
      const response = await reportAPI.createReport(payload);
      console.log('Backend response:', response.data);
      setMessage('Structured interactive report generated successfully.');
      setTimeout(() => navigate(`/preview/${response.data.reportId}`), 900);
    } catch (err) {
      console.error('Report generation error:', err);
      const apiErr = parseApiError(err) || 'Report generation failed at the service layer.';
      setMessage(apiErr);
      alert(`Error generating report: ${apiErr}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputTypeChange = (value) => {
    setInputType(value);
    if (value === 'Sample Data') setInputData(SAMPLE_DATA);
    if (value !== 'Sample Data' && inputType === 'Sample Data') setInputData('');
  };

  const handleFetchJson = async () => {
    if (!jsonUrl.trim()) {
      setMessage('Paste a JSON link before fetching data.');
      return;
    }

    setFetchingJson(true);
    setMessage('');
    try {
      const response = await fetch(jsonUrl.trim());
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }
      const json = await response.json();
      setInputType('JSON Link');
      setInputData(JSON.stringify(json, null, 2));
      setMessage('JSON data fetched successfully.');
    } catch (err) {
      setMessage(`Unable to fetch JSON data. ${err.message}. If this is a CORS issue, use file upload or paste JSON manually.`);
    } finally {
      setFetchingJson(false);
    }
  };

  const handleFileInput = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setInputType('File Upload');
      setInputData(String(reader.result || ''));
    };
    reader.readAsText(file);
  };

  const inputDataLabel = {
    'Sample Data': 'Sample Data Preview',
    'Manual Entry': 'Enter Data',
    'CSV Data': 'Paste CSV Data',
    'JSON Data': 'Paste JSON Data',
    'JSON Link': 'Fetched JSON Data',
    'File Upload': 'Uploaded File Data',
  }[inputType];

  const inputDataPlaceholder = {
    'Manual Entry': 'Example: Date | Category | Region | Revenue',
    'CSV Data': 'Date,Category,Region,Revenue\n2026-01-01,Laptop,North,50000',
    'JSON Data': '[\n  { "date": "2026-01-01", "category": "Laptop", "region": "North", "revenue": 50000 }\n]',
    'JSON Link': 'Fetched JSON will appear here',
    'File Upload': 'Uploaded file content will appear here',
  }[inputType] || '';

  const completionItems = [title, selectedTemplate, reportType, inputData, notes].filter(Boolean).length;
  const completionPercent = Math.round((completionItems / 5) * 100);
  const blueprintRows = [
    ['Mode', selectedReportType.name],
    ['Chart', chartType],
    ['Export', exportFormat],
  ];

  return (
    <div className="report-forge max-w-[1500px] mx-auto space-y-6">
      <div className="forge-panel p-6 lg:p-7">
        <div className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.45em] text-blue-400 mb-3">report forge</p>
            <h1 className="text-4xl lg:text-5xl font-black text-white tracking-tight neon-word">Interactive Generator</h1>
            <p className="text-sm text-slate-400 mt-3 max-w-2xl">
              Assemble a live report blueprint, feed it data, and launch a preview-ready output package.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs text-slate-300 w-full xl:w-auto xl:min-w-[430px]">
            <div className="live-console rounded-2xl px-4 py-3">
              <p className="text-slate-500 uppercase font-semibold">Signal</p>
              <p className="text-white font-black text-xl">{completionPercent}%</p>
            </div>
            <div className="live-console rounded-2xl px-4 py-3">
              <p className="text-slate-500 uppercase font-semibold">Modes</p>
              <p className="text-white font-black text-xl">{REPORT_TYPES.length}</p>
            </div>
            <div className="live-console rounded-2xl px-4 py-3">
              <p className="text-slate-500 uppercase font-semibold">Output</p>
              <p className="text-white font-black text-xl">{exportFormat}</p>
            </div>
          </div>
        </div>
        <div className="mt-6">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.25em] text-slate-500 mb-2">
            <span>blueprint readiness</span>
            <span>{completionItems}/5 systems locked</span>
          </div>
          <div className="signal-rail"><span style={{ width: `${completionPercent}%` }} /></div>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-blue-950/40 border border-blue-900 rounded-lg text-sm text-blue-300 flex items-center gap-2">
          <AlertTriangle size={16} />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleAssemble} className="grid grid-cols-1 2xl:grid-cols-[1fr_380px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          <section className="forge-panel p-6 space-y-5">
            <div className="flex items-center gap-2 text-slate-200">
              <Sparkles size={18} className="text-blue-400" />
              <h2 className="font-black text-xl">Report Details</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <label className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Report Title</span>
                <input
                  type="text"
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg px-4 py-3 text-sm text-white focus:outline-none"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Monthly sales report"
                />
              </label>
              <label className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Template</span>
                <select
                  className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg px-4 py-3 text-sm text-white focus:outline-none"
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                >
                  {templates.map((template) => (
                    <option key={template.id} value={template.id} className="bg-slate-900 text-white">{template.name} ({template.styleCode})</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {REPORT_TYPES.map((type) => {
                const Icon = type.icon;
                const selected = reportType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setReportType(type.id)}
                    className={`forge-tile text-left p-5 transition-all min-h-44 ${
                      selected
                        ? 'is-active border-blue-500 bg-blue-950/30 text-white shadow-2xl shadow-fuchsia-500/15'
                        : 'border-slate-800 bg-slate-950/40 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <Icon size={20} className={selected ? 'text-blue-300' : 'text-slate-500'} />
                    <p className="mt-3 font-bold text-sm">{type.name}</p>
                    <p className="mt-2 text-xs leading-5 text-slate-400">{type.description}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="forge-panel p-6 space-y-5">
            <div className="flex items-center gap-2 text-slate-200">
              <Database size={18} className="text-emerald-400" />
              <h2 className="font-black text-xl">Signal Parameters</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Chart Type</span>
                <select className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" value={chartType} onChange={(e) => setChartType(e.target.value)}>
                  {CHART_TYPES.map((item) => <option key={item} className="bg-slate-900 text-white">{item}</option>)}
                </select>
              </label>
              <label className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Export Format</span>
                <select className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500" value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
                  {EXPORT_FORMATS.map((item) => <option key={item} className="bg-slate-900 text-white">{item}</option>)}
                </select>
              </label>
            </div>

            <label className="block space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Notes</span>
              <textarea
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
          </section>

          <section className="forge-panel p-6 space-y-5">
            <div className="flex items-center gap-2 text-slate-200">
              <FileText size={18} className="text-blue-400" />
              <h2 className="font-black text-xl">Input Data Stream</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[0.45fr_1fr] gap-5">
              <label className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Input Type</span>
                <select
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
                  value={inputType}
                  onChange={(e) => handleInputTypeChange(e.target.value)}
                >
                  {INPUT_TYPES.map((item) => <option key={item} className="bg-slate-900 text-white">{item}</option>)}
                </select>
              </label>

              <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  {inputType === 'JSON Link' ? (
                    <Link2 size={18} className="text-blue-400 mt-0.5 shrink-0" />
                  ) : inputType === 'File Upload' ? (
                    <FileUp size={18} className="text-blue-400 mt-0.5 shrink-0" />
                  ) : inputType === 'Sample Data' ? (
                    <Database size={18} className="text-blue-400 mt-0.5 shrink-0" />
                  ) : (
                    <ClipboardList size={18} className="text-blue-400 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <p className="font-semibold text-white">{inputType}</p>
                    <p className="text-xs leading-5 text-slate-400 mt-1">
                      {inputType === 'Sample Data' && 'Use built-in example data to quickly test report generation.'}
                      {inputType === 'Manual Entry' && 'Type simple row-based data directly into the text area.'}
                      {inputType === 'CSV Data' && 'Paste comma-separated data with a header row.'}
                      {inputType === 'JSON Data' && 'Paste valid JSON data such as an array of objects.'}
                      {inputType === 'JSON Link' && 'Paste a public JSON URL and fetch its data into the report.'}
                      {inputType === 'File Upload' && 'Upload a CSV, JSON, or text file from your computer.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {inputType === 'JSON Link' && (
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-3">
                <label className="space-y-2">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">JSON Link</span>
                  <input
                    type="url"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
                    value={jsonUrl}
                    onChange={(e) => setJsonUrl(e.target.value)}
                    placeholder="https://example.com/data.json"
                  />
                </label>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleFetchJson}
                    disabled={fetchingJson}
                    className="w-full lg:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:text-blue-200 text-white font-semibold px-5 py-3 rounded-lg text-sm transition-colors"
                  >
                    {fetchingJson ? 'Fetching...' : 'Fetch JSON'}
                  </button>
                </div>
              </div>
            )}

            {inputType === 'File Upload' && (
              <label className="block space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Upload File</span>
                <input
                  type="file"
                  accept=".csv,.json,.txt"
                  onChange={handleFileInput}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-300 file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-blue-700 focus:outline-none focus:border-blue-500"
                />
              </label>
            )}

            {(inputType !== 'JSON Link' || inputData) && (
              <label className="block space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {inputDataLabel}
                </span>
                <textarea
                  rows={inputType === 'Sample Data' ? 5 : 8}
                  readOnly={inputType === 'Sample Data'}
                className="data-lines w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-blue-500 disabled:opacity-70"
                  value={inputData}
                  onChange={(e) => setInputData(e.target.value)}
                  placeholder={inputDataPlaceholder}
                />
              </label>
            )}
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-900 disabled:text-blue-200 text-white font-semibold px-6 py-3 rounded-lg text-sm transition-colors"
            >
              <Save size={18} />
              {loading ? 'Generating Report...' : 'Generate Report'}
            </button>
          </div>
        </div>
        <aside className="forge-panel p-5 space-y-5 2xl:sticky 2xl:top-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-slate-500">live blueprint</p>
              <h3 className="text-xl font-black text-white mt-1">{title || 'Untitled Report'}</h3>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-fuchsia-500/30">
              <Sparkles size={20} />
            </div>
          </div>

          <div className="signal-rail"><span style={{ width: `${completionPercent}%` }} /></div>

          <div className="live-console rounded-2xl p-4 space-y-3">
            {blueprintRows.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4 border-b border-white/10 pb-2 last:border-0 last:pb-0">
                <span className="text-[11px] uppercase tracking-wider text-slate-500">{label}</span>
                <span className="text-sm font-bold text-slate-100 text-right">{value}</span>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/25 p-4">
            <p className="text-[11px] uppercase tracking-[0.25em] text-slate-500 mb-3">output packet</p>
            <pre className="max-h-80 overflow-auto whitespace-pre-wrap text-xs leading-5 text-cyan-100">
{JSON.stringify({
  title: title || 'Monthly sales report',
  templateId: selectedTemplate || 'pending',
  mode: selectedReportType.name,
  chartType,
  exportFormat,
  inputType,
}, null, 2)}
            </pre>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-3">
              <p className="uppercase tracking-wider text-emerald-300">data</p>
              <p className="mt-1 font-black text-white">{inputData ? 'linked' : 'waiting'}</p>
            </div>
            <div className="rounded-2xl border border-fuchsia-400/20 bg-fuchsia-400/10 p-3">
              <p className="uppercase tracking-wider text-fuchsia-200">state</p>
              <p className="mt-1 font-black text-white">{loading ? 'launching' : 'armed'}</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
