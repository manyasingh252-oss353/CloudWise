import { VARIANT_FORMULAS } from '../config/variantFormulas.js';

export function generateVariant(input) {
  const text = String(input ?? '').trim();
  if (!/^\d{1,2}$/.test(text)) return { error: 'Enter exactly the last two digits of your roll number (00-99).' };
  const R = Number(text);
  const params = VARIANT_FORMULAS.map((f) => ({ key: f.key, label: f.label, formula: f.formula, value: f.compute(R) }));
  const values = Object.fromEntries(params.map((p) => [p.key, p.value]));
  return { R, suffix: text.padStart(2, '0'), params, values };
}
export const variantToCost = (v) => ({ vms: v.initialVMs, hoursPerDay: v.hoursPerDay, storageGB: v.storageGB, bandwidthGB: v.bandwidthGB });
export const variantToScale = (v) => ({ initial: Math.max(v.initialVMs, v.minInstances), min: v.minInstances, peakMultiplier: v.peakMultiplier });
