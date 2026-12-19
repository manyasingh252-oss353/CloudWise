export const Card = ({ title, children, className = '' }) => (
  <section className={`bg-white rounded-2xl shadow-sm border border-slate-100 p-5 ${className}`}>
    {title && <h3 className="font-semibold text-slate-800 mb-3">{title}</h3>}{children}
  </section>
);
export const PageHeader = ({ title, subtitle }) => (
  <header className="mb-6"><h1 className="text-2xl font-bold text-slate-900">{title}</h1>{subtitle && <p className="text-slate-500 mt-1 max-w-3xl">{subtitle}</p>}</header>
);
export const Stat = ({ label, value, sub }) => (
  <div className="rounded-xl bg-indigo-50 px-4 py-3"><div className="text-xs text-indigo-700">{label}</div><div className="text-xl font-bold text-indigo-950">{value}</div>{sub && <div className="text-xs text-slate-500">{sub}</div>}</div>
);
const inputCls = (err) => `w-full rounded-lg border px-3 py-2 text-sm bg-white ${err ? 'border-red-400' : 'border-slate-300'}`;
export const NumberField = ({ label, value, onChange, error, step = 1 }) => (
  <label className="block text-sm"><span className="text-slate-600">{label}</span>
    <input type="number" step={step} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls(error)} />
    {error && <span className="text-red-600 text-xs">{error}</span>}</label>
);
export const SelectField = ({ label, value, onChange, options, error }) => (
  <label className="block text-sm"><span className="text-slate-600">{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputCls(error)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    {error && <span className="text-red-600 text-xs">{error}</span>}</label>
);
export const Btn = ({ children, variant = 'primary', ...p }) => (
  <button {...p} className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${variant === 'primary' ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'}`}>{children}</button>
);
export const inr = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export const COLORS = ['#4f46e5', '#7c3aed', '#3b82f6', '#a78bfa', '#06b6d4'];
