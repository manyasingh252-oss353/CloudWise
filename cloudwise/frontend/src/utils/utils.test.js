import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreModels, SERVICE_TABLE, SERVICE_MODELS, DEPLOY_TABLE, DEPLOY_MODELS } from './recommendations.js';
import { calculateCost, validateCostInput } from './costCalculator.js';
import { generateVariant } from './personalVariant.js';
import { simulate, summarize, validateScaleConfig, SCALE_DEFAULTS } from './autoScaling.js';

const svc = (a) => scoreModels(SERVICE_TABLE, a, SERVICE_MODELS).best.model;
const dep = (a) => scoreModels(DEPLOY_TABLE, a, DEPLOY_MODELS).best.model;

test('service: IaaS', () => assert.equal(svc({ purpose: 'vm', control: 'full', servers: 'yes', expertise: 'advanced', budget: 'high', customization: 'high' }), 'IaaS'));
test('service: PaaS', () => assert.equal(svc({ purpose: 'app', control: 'moderate', servers: 'partially', expertise: 'intermediate', budget: 'medium', customization: 'medium' }), 'PaaS'));
test('service: SaaS', () => assert.equal(svc({ purpose: 'software', control: 'minimal', servers: 'no', expertise: 'beginner', budget: 'low', customization: 'low' }), 'SaaS'));
test('deployment: Public', () => assert.equal(dep({ sensitivity: 'low', security: 'standard', budget: 'low', scalability: 'high', ownership: 'none', regulatory: 'none', shared: 'yes' }), 'Public'));
test('deployment: Private', () => assert.equal(dep({ sensitivity: 'high', security: 'strict', budget: 'high', scalability: 'low', ownership: 'full', regulatory: 'strict', shared: 'no' }), 'Private'));
test('deployment: Hybrid', () => assert.equal(dep({ sensitivity: 'medium', security: 'high', budget: 'medium', scalability: 'medium', ownership: 'partial', regulatory: 'moderate', shared: 'yes' }), 'Hybrid'));
test('deployment: Community', () => assert.equal(dep({ sensitivity: 'medium', security: 'high', budget: 'low', scalability: 'low', ownership: 'partial', regulatory: 'moderate', shared: 'community' }), 'Community'));

const base = { vms: 2, vmSize: 'medium', hoursPerDay: 8, daysPerMonth: 30, storageGB: 100, database: 'standard', bandwidthGB: 100, support: 'standard' };
test('compute cost', () => assert.equal(calculateCost(base).compute, 2400));
test('storage cost', () => assert.equal(calculateCost(base).storage, 50));
test('database cost', () => assert.equal(calculateCost(base).database, 700));
test('bandwidth cost', () => assert.equal(calculateCost(base).bandwidth, 100));
test('total and annual', () => { const r = calculateCost(base); assert.equal(r.total, 3450); assert.equal(r.annual, 41400); });
test('invalid cost input rejected', () => {
  const e = validateCostInput({ ...base, vms: -1, hoursPerDay: 30, storageGB: 'abc' });
  assert.ok(e.vms && e.hoursPerDay && e.storageGB);
  assert.deepEqual(validateCostInput(base), {});
});

test('variant for R=47', () => {
  const v = generateVariant('47').values;
  assert.deepEqual(v, { initialVMs: 4, storageGB: 120, hoursPerDay: 10, bandwidthGB: 240, peakMultiplier: 2, minInstances: 3 });
});
test('variant is reproducible and validated', () => {
  assert.deepEqual(generateVariant('05'), generateVariant('05'));
  assert.ok(generateVariant('abc').error && generateVariant('123').error && generateVariant('').error);
});

test('autoscaling respects min and max for many configs', () => {
  for (const max of [3, 5, 10]) for (const min of [1, 2]) for (const mult of [1, 2.5]) {
    const cfg = { ...SCALE_DEFAULTS, min, max, initial: min, peakMultiplier: mult };
    for (const r of simulate(cfg)) assert.ok(r.instances >= min && r.instances <= max);
  }
});
test('autoscaling is reproducible and scales up at peak', () => {
  const a = simulate(SCALE_DEFAULTS), b = simulate(SCALE_DEFAULTS);
  assert.deepEqual(a, b);
  const s = summarize(a);
  assert.ok(s.scaleUps > 0 && s.scaleDowns > 0);
  assert.equal(s.peakHour, '15:00');
  assert.equal(s.instanceHours, a.reduce((t, r) => t + r.instances, 0));
});
test('invalid scale config', () => {
  assert.ok(validateScaleConfig({ ...SCALE_DEFAULTS, min: 5, max: 2 }).min);
  assert.ok(validateScaleConfig({ ...SCALE_DEFAULTS, scaleDown: 80 }).scaleDown);
  assert.deepEqual(validateScaleConfig(SCALE_DEFAULTS), {});
});
