import { useEffect, useMemo, useState } from 'react';
import { ComposedChart, LineChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, PageHeader, NumberField, Btn, Stat, inr } from '../components/UI.jsx';
import { useApp } from '../state/AppContext.jsx';
import { simulate, summarize, validateScaleConfig, SCALE_DEFAULTS } from '../utils/autoScaling.js';
import { RATE_CARD } from '../config/rateCard.js';

export default function AutoScaling() {
  const { scale, setScale } = useApp();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const errors = validateScaleConfig(scale);
  const valid = Object.keys(errors).length === 0;
  const rows = useMemo(() => (valid ? simulate(scale) : []), [scale, valid]);
  const visible = rows.slice(0, step);
  const s = summarize(visible);
  const set = (k) => (v) => { setScale({ ...scale, [k]: v }); setStep(0); setPlaying(false); };

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setStep((x) => { if (x >= 24) { setPlaying(false); return 24; } return x + 1; }), 600);
    return () => clearInterval(id);
  }, [playing]);

  const data = rows.map((r, i) => ({ ...r, active: i < step ? r.instances : null, util: i < step ? r.utilization : null, cap: i < step ? r.capacity : null }));
  const start = () => { setStep(0); setPlaying(true); };
  const reset = () => { setPlaying(false); setStep(0); setScale({ ...SCALE_DEFAULTS }); };

  return (<>
    <PageHeader title="24-Hour Auto-Scaling Simulator" subtitle="A fixed traffic dataset is replayed hour by hour. Instances scale up when utilization passes the upper threshold and scale down after two low-utilization hours." />
    <div className="grid lg:grid-cols-3 gap-6">
      <Card title="Configuration"><div className="space-y-3">
        <NumberField label="Initial instances" value={scale.initial} onChange={set('initial')} error={errors.initial} />
        <NumberField label="Minimum instances" value={scale.min} onChange={set('min')} error={errors.min} />
        <NumberField label="Maximum instances" value={scale.max} onChange={set('max')} error={errors.max} />
        <NumberField label="Requests per instance" value={scale.requestsPerInstance} onChange={set('requestsPerInstance')} error={errors.requestsPerInstance} />
        <NumberField label="Scale-up threshold (%)" value={scale.scaleUp} onChange={set('scaleUp')} error={errors.scaleUp} />
        <NumberField label="Scale-down threshold (%)" value={scale.scaleDown} onChange={set('scaleDown')} error={errors.scaleDown} />
        <NumberField label="Peak traffic multiplier (9:00-17:00)" value={scale.peakMultiplier} onChange={set('peakMultiplier')} error={errors.peakMultiplier} step="0.1" />
      </div></Card>
      <div className="lg:col-span-2 space-y-6">
        <div className="flex flex-wrap gap-2">
          <Btn disabled={!valid} onClick={start}>Start simulation</Btn>
          <Btn variant="secondary" disabled={!valid || step >= 24} onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</Btn>
          <Btn variant="secondary" disabled={!valid} onClick={() => { setPlaying(false); setStep(24); }}>Run all 24 hours</Btn>
          <Btn variant="secondary" onClick={reset}>Reset simulation</Btn>
        </div>
        {!valid ? <Card><p role="alert" className="text-red-600 text-sm">Fix the highlighted settings to run the simulation.</p></Card> : (<>
          <Card title="Traffic demand vs capacity"><div className="h-64"><ResponsiveContainer><ComposedChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" interval={2} /><YAxis /><Tooltip /><Legend />
            <Area type="monotone" dataKey="demand" name="Demand (requests)" fill="#c7d2fe" stroke="#4f46e5" /><Line type="stepAfter" dataKey="cap" name="Capacity" stroke="#7c3aed" dot={false} connectNulls={false} /></ComposedChart></ResponsiveContainer></div></Card>
          <Card title="Active instances and utilization"><div className="h-56"><ResponsiveContainer><LineChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" interval={2} /><YAxis yAxisId="l" allowDecimals={false} /><YAxis yAxisId="r" orientation="right" unit="%" /><Tooltip /><Legend />
            <Line yAxisId="l" type="stepAfter" dataKey="active" name="Instances" stroke="#4f46e5" strokeWidth={2} /><Line yAxisId="r" type="monotone" dataKey="util" name="Utilization %" stroke="#06b6d4" /></LineChart></ResponsiveContainer></div></Card>
          {!s ? <Card><p className="text-sm text-slate-500">Press Start simulation to run the 24 hours. Statistics appear as hours pass.</p></Card> : (
            <div className="grid sm:grid-cols-3 gap-3">
              <Stat label="Hours simulated" value={`${step} / 24`} /><Stat label="Peak traffic hour" value={s.peakHour} sub={`${s.peakDemand} requests`} />
              <Stat label="Instance-hours" value={s.instanceHours} /><Stat label="Estimated cost" value={inr(s.cost)} sub={`Medium VM ₹${RATE_CARD.vm.medium}/hr`} />
              <Stat label="Avg utilization" value={`${s.avgUtilization}%`} sub={s.overloadedHours ? `${s.overloadedHours} overloaded hour(s)` : 'No overload'} /><Stat label="Scale-ups / downs" value={`${s.scaleUps} / ${s.scaleDowns}`} />
            </div>)}
          <Card title="Why this shows rapid elasticity"><p className="text-sm text-slate-600">Capacity follows demand automatically: instances are added within the hour when utilization crosses the threshold and removed when traffic stays low. You pay for instance-hours actually used (measured service) instead of running the peak instance count all day, which is where the cost saving comes from.</p></Card>
        </>)}
      </div>
    </div></>);
}
