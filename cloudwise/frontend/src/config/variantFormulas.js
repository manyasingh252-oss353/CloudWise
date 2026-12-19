// Suggested formulas (NOT official). Replace with faculty formulas here; R = last two digits of roll number.
const r1 = (x) => Math.round(x * 10) / 10;
export const VARIANT_FORMULAS = [
  { key: 'initialVMs', label: 'Initial VM count', formula: '2 + (R mod 5)', compute: (R) => 2 + (R % 5) },
  { key: 'storageGB', label: 'Storage (GB)', formula: '50 + 10 x (R mod 10)', compute: (R) => 50 + 10 * (R % 10) },
  { key: 'hoursPerDay', label: 'Daily usage hours', formula: '8 + (R mod 9)', compute: (R) => 8 + (R % 9) },
  { key: 'bandwidthGB', label: 'Bandwidth (GB)', formula: '100 + 20 x (R mod 10)', compute: (R) => 100 + 20 * (R % 10) },
  { key: 'peakMultiplier', label: 'Peak traffic multiplier', formula: '1.5 + 0.1 x (R mod 6)', compute: (R) => r1(1.5 + 0.1 * (R % 6)) },
  { key: 'minInstances', label: 'Minimum instances', formula: '1 + (R mod 3)', compute: (R) => 1 + (R % 3) },
];
