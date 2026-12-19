import { RATE_CARD } from '../config/rateCard.js';

// Fixed 24-hour dataset (concurrent requests, hours 0-23): night low, morning moderate, work-hours peak, evening taper.
export const BASE_TRAFFIC = [120, 100, 90, 85, 90, 110, 200, 350, 500, 650, 750, 800, 780, 800, 850, 900, 820, 700, 550, 450, 350, 260, 190, 140];
export const PEAK_START = 9, PEAK_END = 17;
export const SCALE_DEFAULTS = { initial: 2, min: 1, max: 10, requestsPerInstance: 100, scaleUp: 70, scaleDown: 30, peakMultiplier: 1 };
const DOWN_HOURS_REQUIRED = 2; // scale down only after utilization stays low for 2 consecutive hours

export function validateScaleConfig(c) {
  const e = {};
  const n = (k) => Number(c[k]);
  for (const k of ['initial', 'min', 'max', 'requestsPerInstance']) if (!Number.isInteger(n(k)) || n(k) < 1) e[k] = 'Must be a whole number of at least 1.';
  if (!(n('peakMultiplier') >= 1)) e.peakMultiplier = 'Must be at least 1.';
  if (!(n('scaleUp') > 0 && n('scaleUp') <= 100)) e.scaleUp = 'Must be between 1 and 100.';
  if (!(n('scaleDown') >= 0 && n('scaleDown') < 100)) e.scaleDown = 'Must be between 0 and 99.';
  if (!e.scaleUp && !e.scaleDown && n('scaleDown') >= n('scaleUp')) e.scaleDown = 'Scale-down threshold must be below scale-up threshold.';
  if (!e.min && !e.max && n('min') > n('max')) e.min = 'Minimum cannot exceed maximum.';
  if (!e.initial && !e.min && !e.max && (n('initial') < n('min') || n('initial') > n('max'))) e.initial = 'Initial count must be between minimum and maximum.';
  return e;
}

export function demandSeries(multiplier = 1) {
  return BASE_TRAFFIC.map((d, h) => Math.round(h >= PEAK_START && h <= PEAK_END ? d * multiplier : d));
}

export function simulate(cfg) {
  const c = Object.fromEntries(Object.entries(cfg).map(([k, v]) => [k, Number(v)]));
  const clamp = (x) => Math.min(c.max, Math.max(c.min, x));
  let current = clamp(c.initial), lowStreak = 0;
  return demandSeries(c.peakMultiplier).map((demand, hour) => {
    const target = clamp(Math.ceil(demand / (c.requestsPerInstance * (c.scaleUp / 100))));
    const before = current * c.requestsPerInstance;
    const util = (demand / before) * 100;
    let action = 'hold';
    if (util > c.scaleUp && target > current) { current = target; action = 'up'; lowStreak = 0; }
    else if (util < c.scaleDown) {
      lowStreak += 1;
      if (lowStreak >= DOWN_HOURS_REQUIRED && target < current) { current = target; action = 'down'; lowStreak = 0; }
    } else lowStreak = 0;
    const capacity = current * c.requestsPerInstance;
    return { hour, label: `${String(hour).padStart(2, '0')}:00`, demand, instances: current, capacity, utilization: Math.round((demand / capacity) * 1000) / 10, action, overloaded: demand > capacity };
  });
}

export function summarize(rows, vmRate = RATE_CARD.vm.medium) {
  if (!rows.length) return null;
  const peak = rows.reduce((a, b) => (b.demand > a.demand ? b : a));
  const instanceHours = rows.reduce((s, r) => s + r.instances, 0);
  return {
    peakHour: peak.label, peakDemand: peak.demand, instanceHours,
    cost: Math.round(instanceHours * vmRate * 100) / 100,
    scaleUps: rows.filter((r) => r.action === 'up').length,
    scaleDowns: rows.filter((r) => r.action === 'down').length,
    avgUtilization: Math.round((rows.reduce((s, r) => s + r.utilization, 0) / rows.length) * 10) / 10,
    overloadedHours: rows.filter((r) => r.overloaded).length,
  };
}
