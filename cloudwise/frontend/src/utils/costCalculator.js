import { RATE_CARD } from '../config/rateCard.js';
const round2 = (x) => Math.round(x * 100) / 100;

export function validateCostInput(c) {
  const e = {};
  const num = (k, label, min, max, int) => {
    const v = Number(c[k]);
    if (c[k] === '' || c[k] === null || Number.isNaN(v)) e[k] = `${label} must be a number.`;
    else if (v < min) e[k] = `${label} cannot be less than ${min}.`;
    else if (v > max) e[k] = `${label} cannot be more than ${max}.`;
    else if (int && !Number.isInteger(v)) e[k] = `${label} must be a whole number.`;
  };
  num('vms', 'Number of VMs', 0, 1000, true);
  num('hoursPerDay', 'Hours per day', 0, 24, false);
  num('daysPerMonth', 'Operating days', 0, 31, true);
  num('storageGB', 'Storage', 0, 100000, false);
  num('bandwidthGB', 'Bandwidth', 0, 100000, false);
  if (!(c.vmSize in RATE_CARD.vm)) e.vmSize = 'Choose a VM size.';
  if (!(c.database in RATE_CARD.database)) e.database = 'Choose a database type.';
  if (!(c.support in RATE_CARD.support)) e.support = 'Choose a support plan.';
  return e;
}

export function calculateCost(c, rates = RATE_CARD) {
  const compute = Number(c.vms) * rates.vm[c.vmSize] * Number(c.hoursPerDay) * Number(c.daysPerMonth);
  const storage = Number(c.storageGB) * rates.storagePerGB;
  const database = rates.database[c.database];
  const bandwidth = Number(c.bandwidthGB) * rates.bandwidthPerGB;
  const support = rates.support[c.support];
  const total = compute + storage + database + bandwidth + support;
  return { compute: round2(compute), storage: round2(storage), database, bandwidth: round2(bandwidth), support, total: round2(total), annual: round2(total * 12) };
}

export const compareVmSizes = (c) => Object.keys(RATE_CARD.vm).map((size) => ({ size, total: calculateCost({ ...c, vmSize: size }).total }));

export function savingTips(c, r) {
  const t = [];
  if (c.vmSize === 'large') t.push('Right-size: check whether a Medium VM can handle the load; it halves the hourly rate.');
  if (Number(c.hoursPerDay) >= 20) t.push('Schedule VMs to shut down at low-traffic hours instead of running them around the clock.');
  if (c.database === 'advanced') t.push('Advanced database is the costliest tier; Standard may be enough unless you need its extra capacity.');
  if (Number(c.storageGB) > 500) t.push('Delete unused snapshots and old data to reduce storage cost.');
  if (Number(c.bandwidthGB) > 500) t.push('Compress and cache content to reduce outgoing bandwidth.');
  if (c.support === 'standard' && r.total < 1500) t.push('Basic support is free; Standard support is a large share of a small bill.');
  if (r.total > 0 && r.compute / r.total > 0.6) t.push('Compute is over 60% of the bill. Auto-scaling (see the simulator) pays only for the instances you need.');
  if (!t.length) t.push('This configuration is already lean. Re-check usage each month.');
  return t;
}
