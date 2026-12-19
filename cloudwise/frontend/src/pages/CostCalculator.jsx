import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, PageHeader, NumberField, SelectField, Btn, Stat, inr, COLORS } from '../components/UI.jsx';
import { useApp, COST_DEFAULTS } from '../state/AppContext.jsx';
import { RATE_CARD, DISCLAIMER } from '../config/rateCard.js';
import { calculateCost, validateCostInput, compareVmSizes, savingTips } from '../utils/costCalculator.js';

export default function CostCalculator() {
  const { cost, setCost } = useApp();
  const set = (k) => (v) => setCost({ ...cost, [k]: v });
  const errors = validateCostInput(cost);
  const valid = Object.keys(errors).length === 0;
  const r = valid ? calculateCost(cost) : null;
  const pie = r ? [['Compute', r.compute], ['Storage', r.storage], ['Database', r.database], ['Bandwidth', r.bandwidth], ['Support', r.support]].filter(([, v]) => v > 0).map(([name, value]) => ({ name, value })) : [];
  const opts = (o) => Object.keys(o).map((k) => [k, k[0].toUpperCase() + k.slice(1) + (o === RATE_CARD.vm ? ` (₹${o[k]}/hr)` : '')]);

  return (<>
    <PageHeader title="ABES Cloud Cost Calculator" subtitle="Estimate monthly and annual cost with pay-as-you-go pricing." />
    <p className="mb-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-2">{DISCLAIMER}</p>
    <div className="grid lg:grid-cols-3 gap-6">
      <Card title="Configuration" className="lg:col-span-1">
        <div className="space-y-3">
          <NumberField label="Number of VMs" value={cost.vms} onChange={set('vms')} error={errors.vms} />
          <SelectField label="VM size" value={cost.vmSize} onChange={set('vmSize')} options={opts(RATE_CARD.vm)} error={errors.vmSize} />
          <NumberField label="Hours of usage per day" value={cost.hoursPerDay} onChange={set('hoursPerDay')} error={errors.hoursPerDay} step="0.5" />
          <NumberField label="Operating days per month" value={cost.daysPerMonth} onChange={set('daysPerMonth')} error={errors.daysPerMonth} />
          <NumberField label="Storage (GB)" value={cost.storageGB} onChange={set('storageGB')} error={errors.storageGB} />
          <SelectField label="Database" value={cost.database} onChange={set('database')} options={opts(RATE_CARD.database)} error={errors.database} />
          <NumberField label="Monthly bandwidth (GB)" value={cost.bandwidthGB} onChange={set('bandwidthGB')} error={errors.bandwidthGB} />
          <SelectField label="Support plan" value={cost.support} onChange={set('support')} options={opts(RATE_CARD.support)} error={errors.support} />
          <Btn variant="secondary" onClick={() => setCost(COST_DEFAULTS)}>Reset</Btn>
        </div>
      </Card>
      <div className="lg:col-span-2 space-y-6">
        {!r ? <Card><p className="text-red-600 text-sm" role="alert">Fix the highlighted fields to see your estimate.</p></Card> : (<>
          <div className="grid sm:grid-cols-2 gap-4"><Stat label="Estimated monthly cost" value={inr(r.total)} /><Stat label="Estimated annual cost" value={inr(r.annual)} sub="Monthly × 12" /></div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card title="Breakdown"><table className="w-full text-sm"><tbody>
              {[['Compute', r.compute], ['Storage', r.storage], ['Database', r.database], ['Bandwidth', r.bandwidth], ['Support', r.support]].map(([k, v]) => <tr key={k} className="border-b"><td className="py-1.5">{k}</td><td className="text-right">{inr(v)}</td></tr>)}
              <tr className="font-bold"><td className="py-1.5">Total</td><td className="text-right">{inr(r.total)}</td></tr></tbody></table></Card>
            <Card title="Cost distribution">{pie.length ? <div className="h-56"><ResponsiveContainer><PieChart><Pie data={pie} dataKey="value" nameKey="name" outerRadius={80}>{pie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(v) => inr(v)} /><Legend /></PieChart></ResponsiveContainer></div> : <p className="text-sm text-slate-500">All costs are zero, so there is nothing to chart.</p>}</Card>
          </div>
          <Card title="Configuration comparison: same setup, different VM sizes"><div className="h-52"><ResponsiveContainer><BarChart data={compareVmSizes(cost)}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="size" /><YAxis /><Tooltip formatter={(v) => inr(v)} /><Bar dataKey="total" fill="#6366f1" name="Monthly total" /></BarChart></ResponsiveContainer></div></Card>
          <Card title="Cost-saving recommendations"><ul className="list-disc pl-5 text-sm space-y-1">{savingTips(cost, r).map((t) => <li key={t}>{t}</li>)}</ul></Card>
        </>)}
      </div>
    </div></>);
}
