import { Card, PageHeader } from '../components/UI.jsx';

export const CHARACTERISTICS = [
  ['On-demand self-service', 'Provision servers or storage yourself, instantly, without talking to a human. Example: launching a VM from a console.'],
  ['Broad network access', 'Services are reachable over the network from phones, laptops and browsers. Example: opening Google Docs on any device.'],
  ['Resource pooling', 'The provider\'s resources serve many customers at once (multi-tenancy) and are assigned dynamically.'],
  ['Rapid elasticity', 'Capacity scales out and in quickly to match demand, as the auto-scaling simulator shows.'],
  ['Measured service', 'Usage is metered and billed, so you pay for what you use. Example: per-hour VM billing.'],
];
const TERMS = [
  ['Virtualization', 'Software (a hypervisor) splits one physical machine into many isolated virtual machines. It makes resource pooling and fast provisioning possible.'],
  ['Elasticity', 'Automatically adding or removing resources as load changes. Scalability is the ability to grow; elasticity also shrinks.'],
  ['Pay-as-you-go', 'No upfront hardware cost. You are charged per hour, GB or request that you actually use.'],
  ['Cloud economics', 'Cloud turns capital expense (buying servers) into operating expense (renting), and cuts waste from idle capacity.'],
];
const SERVICE = [['IaaS', 'Virtual machines, storage, networks', 'You: OS, apps, data', 'AWS EC2'], ['PaaS', 'Platform to build and run apps', 'You: app code, data', 'Render, Heroku'], ['SaaS', 'Complete software product', 'You: your data and settings', 'Gmail, Zoom']];
const DEPLOY = [['Public', 'Open to anyone, run by a provider', 'AWS, Azure'], ['Private', 'Single organization only', 'On-premises OpenStack'], ['Hybrid', 'Private plus public, linked', 'Bursting to public at peaks'], ['Community', 'Shared by organizations with common needs', 'Government or university clouds']];

const Table = ({ head, rows }) => (<div className="overflow-x-auto"><table className="w-full text-sm min-w-[480px]"><thead><tr className="text-left border-b">{head.map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
  <tbody>{rows.map((r) => <tr key={r[0]} className="border-b last:border-0">{r.map((c, i) => <td key={i} className={`py-2 pr-3 ${i === 0 ? 'font-medium' : ''}`}>{c}</td>)}</tr>)}</tbody></table></div>);

export default function CloudConcepts() {
  return (<>
    <PageHeader title="Cloud Computing Concepts" subtitle="The ideas CloudWise demonstrates, in plain language." />
    <h2 className="font-semibold mb-3">Five essential characteristics (NIST)</h2>
    <div className="grid md:grid-cols-3 gap-4 mb-8">{CHARACTERISTICS.map(([t, d]) => <Card key={t} title={t}><p className="text-sm text-slate-600">{d}</p></Card>)}</div>
    <div className="space-y-6">
      <Card title="Service models"><Table head={['Model', 'What you get', 'Who manages what', 'Example']} rows={SERVICE} /></Card>
      <Card title="Deployment models"><Table head={['Model', 'Description', 'Example']} rows={DEPLOY} /></Card>
      <div className="grid md:grid-cols-2 gap-4">{TERMS.map(([t, d]) => <Card key={t} title={t}><p className="text-sm text-slate-600">{d}</p></Card>)}</div>
    </div></>);
}
