import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, PageHeader, Stat, Btn, inr } from '../components/UI.jsx';
import { useApp } from '../state/AppContext.jsx';
import { SERVICE_QUESTIONS, SERVICE_TABLE, SERVICE_MODELS, DEPLOY_QUESTIONS, DEPLOY_TABLE, DEPLOY_MODELS, scoreModels, isComplete } from '../utils/recommendations.js';
import { validateCostInput, calculateCost } from '../utils/costCalculator.js';
import { simulate, summarize, validateScaleConfig } from '../utils/autoScaling.js';
import { generateVariant } from '../utils/personalVariant.js';
import { CHARACTERISTICS } from './CloudConcepts.jsx';

function PersonalVariant() {
  const { variant, applyVariant } = useApp();
  const [text, setText] = useState(variant?.suffix || '');
  const [error, setError] = useState('');
  const run = () => { const v = generateVariant(text); if (v.error) { setError(v.error); return; } setError(''); applyVariant(v); };
  return (<Card title="Personal variant (roll number)">
    <div className="flex flex-wrap items-end gap-3"><label className="text-sm">Last two digits of roll number<input value={text} onChange={(e) => setText(e.target.value)} maxLength={2} inputMode="numeric" className="block mt-1 w-28 rounded-lg border border-slate-300 px-3 py-2" /></label>
      <Btn onClick={run}>Generate and apply</Btn></div>
    {error && <p role="alert" className="text-red-600 text-xs mt-2">{error}</p>}
    <p className="text-xs text-slate-500 mt-2">Suggested formulas, not official. Replace them in config/variantFormulas.js if faculty provides others.</p>
    {variant && (<div className="mt-3 overflow-x-auto"><p className="text-sm mb-2">Roll number suffix: <b>{variant.suffix}</b> (R = {variant.R}). Applied to the calculator and simulator.</p>
      <table className="w-full text-sm min-w-[420px]"><thead><tr className="text-left border-b"><th className="py-1">Parameter</th><th>Formula</th><th>Value</th></tr></thead>
        <tbody>{variant.params.map((p) => <tr key={p.key} className="border-b last:border-0"><td className="py-1">{p.label}</td><td><code>{p.formula}</code></td><td className="font-medium">{p.value}</td></tr>)}</tbody></table></div>)}
  </Card>);
}

export default function Dashboard() {
  const { serviceAnswers, deployAnswers, cost, scale } = useApp();
  const [health, setHealth] = useState('checking');
  useEffect(() => {
    fetch('/api/health')
      .then((r) => {
        if (!r.ok) throw new Error('Health check failed');
        return r.json();
      })
      .then((d) => setHealth(d.status === 'ok' ? 'online' : 'error'))
      .catch(() => setHealth('offline'));
  }, []);

  const svc = isComplete(SERVICE_QUESTIONS, serviceAnswers) ? scoreModels(SERVICE_TABLE, serviceAnswers, SERVICE_MODELS).best : null;
  const dep = isComplete(DEPLOY_QUESTIONS, deployAnswers) ? scoreModels(DEPLOY_TABLE, deployAnswers, DEPLOY_MODELS).best : null;
  const c = Object.keys(validateCostInput(cost)).length ? null : calculateCost(cost);
  const s = Object.keys(validateScaleConfig(scale)).length ? null : summarize(simulate(scale));
  const links = [['/service-advisor', 'Service Model Advisor'], ['/deployment-advisor', 'Deployment Model Advisor'], ['/cost-calculator', 'Cost Calculator'], ['/auto-scaling', 'Auto-Scaling Simulator']];

  return (<>
    <PageHeader title="Welcome to CloudWise" subtitle="Pick the right cloud service and deployment model, estimate what it will cost, and watch auto-scaling react to traffic." />
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Stat label="Recommended service model" value={svc ? `${svc.model} (${svc.percent}%)` : 'Not yet answered'} />
      <Stat label="Recommended deployment model" value={dep ? `${dep.model} (${dep.percent}%)` : 'Not yet answered'} />
      <Stat label="Estimated monthly cost" value={c ? inr(c.total) : 'Check inputs'} sub={c ? `${inr(c.annual)} per year` : ''} />
      <Stat label="Auto-scaling (24h)" value={s ? `${s.instanceHours} instance-hrs` : 'Check inputs'} sub={s ? `${s.scaleUps} up / ${s.scaleDowns} down, ${inr(s.cost)}` : ''} />
    </div>
    <div className="grid lg:grid-cols-2 gap-6">
      <Card title="Quick navigation"><div className="flex flex-wrap gap-2">{links.map(([to, l]) => <Link key={to} to={to} className="px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm hover:bg-indigo-100">{l}</Link>)}</div>
        <p className="text-sm text-slate-500 mt-4">Backend status: <b className={health === 'online' ? 'text-green-600' : 'text-slate-700'}>{health}</b></p></Card>
      <Card title="Project overview"><p className="text-sm text-slate-600">CloudWise combines four engines: service-model scoring, deployment-model scoring, an ABES Cloud cost calculator and a 24-hour auto-scaling simulator. Everything on this page updates from your inputs.</p></Card>
      <PersonalVariant />
      <Card title="Cloud concept highlights"><ul className="text-sm space-y-2">{CHARACTERISTICS.slice(0, 5).map(([t, d]) => <li key={t}><b>{t}:</b> {d.split('.')[0]}.</li>)}</ul></Card>
    </div></>);
}
