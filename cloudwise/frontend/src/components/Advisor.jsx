import { useState } from 'react';
import { Card, Btn } from './UI.jsx';
import { scoreModels, isComplete, reasonsFor } from '../utils/recommendations.js';

export default function Advisor({ questions, table, models, info, compareRows, answers, setAnswers }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const ready = isComplete(questions, answers);
  const result = ready ? scoreModels(table, answers, models) : null;
  const submit = () => { if (!ready) { setError('Answer every question to get a recommendation.'); setSubmitted(false); } else { setError(''); setSubmitted(true); } };
  const reset = () => { setAnswers({}); setSubmitted(false); setError(''); };
  const best = result?.best.model;

  return (
    <div className="space-y-6">
      <Card title="Answer the questions">
        <div className="grid md:grid-cols-2 gap-5">
          {questions.map((q) => (
            <fieldset key={q.id}><legend className="text-sm font-medium mb-2">{q.label}</legend>
              <div className="flex flex-wrap gap-2">{q.options.map((o) => (
                <button key={o.value} type="button" aria-pressed={answers[q.id] === o.value}
                  onClick={() => { setAnswers({ ...answers, [q.id]: o.value }); setSubmitted(false); }}
                  className={`px-3 py-1.5 rounded-full text-sm border ${answers[q.id] === o.value ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-300 hover:bg-indigo-50'}`}>{o.label}</button>))}
              </div></fieldset>))}
        </div>
        {error && <p role="alert" className="text-red-600 text-sm mt-4">{error}</p>}
        <div className="flex gap-3 mt-5"><Btn onClick={submit}>Get recommendation</Btn><Btn variant="secondary" onClick={reset}>Reset</Btn></div>
      </Card>

      {!submitted && !error && <Card><p className="text-slate-500 text-sm">Your recommendation will appear here once you answer every question.</p></Card>}

      {submitted && result && (<>
        <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><div className="text-sm text-slate-500">Recommended</div><div className="text-3xl font-bold text-indigo-700">{best}</div><p className="text-slate-600 mt-1 max-w-xl">{info[best].summary}</p></div>
            <div className="text-right"><div className="text-sm text-slate-500">Recommendation score</div><div className="text-4xl font-bold">{result.best.percent}%</div></div>
          </div>
          <div className="mt-4 space-y-2">{result.ranked.map((r) => (
            <div key={r.model} className="flex items-center gap-3 text-sm"><span className="w-20">{r.model}</span>
              <div className="flex-1 h-2 bg-white rounded-full"><div className="h-2 rounded-full bg-indigo-500" style={{ width: `${r.percent}%` }} /></div><span className="w-10 text-right">{r.percent}%</span></div>))}</div>
        </Card>
        <div className="grid md:grid-cols-2 gap-6">
          <Card title="Why this recommendation"><ul className="list-disc pl-5 text-sm space-y-1">{reasonsFor(questions, table, answers, best).map((r) => <li key={r}>{r}</li>)}</ul></Card>
          <Card title="Real-world examples"><ul className="list-disc pl-5 text-sm space-y-1">{info[best].examples.map((x) => <li key={x}>{x}</li>)}</ul></Card>
          <Card title="Advantages"><ul className="list-disc pl-5 text-sm space-y-1">{info[best].advantages.map((x) => <li key={x}>{x}</li>)}</ul></Card>
          <Card title="Disadvantages / limitations"><ul className="list-disc pl-5 text-sm space-y-1">{info[best].disadvantages.map((x) => <li key={x}>{x}</li>)}</ul></Card>
          <Card title="Suitable use cases" className="md:col-span-2"><ul className="list-disc pl-5 text-sm space-y-1">{info[best].useCases.map((x) => <li key={x}>{x}</li>)}</ul></Card>
        </div>
      </>)}

      <Card title="Comparison">
        <div className="overflow-x-auto"><table className="w-full text-sm min-w-[600px]">
          <thead><tr className="text-left border-b"><th className="py-2 pr-3"></th>{models.map((m) => <th key={m} className={`py-2 pr-3 ${m === best && submitted ? 'text-indigo-700' : ''}`}>{m}</th>)}</tr></thead>
          <tbody>{compareRows.map((row) => (<tr key={row} className="border-b last:border-0 align-top"><td className="py-2 pr-3 font-medium">{row}</td>{models.map((m) => <td key={m} className="py-2 pr-3">{info[m].rows[row]}</td>)}</tr>))}</tbody>
        </table></div>
      </Card>
    </div>
  );
}
