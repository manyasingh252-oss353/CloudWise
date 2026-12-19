// Generic scoring: table[questionId][answerValue] = { Model: points }
export function scoreModels(table, answers, models) {
  const points = Object.fromEntries(models.map((m) => [m, 0]));
  let maxTotal = 0;
  for (const q of Object.keys(table)) {
    const best = Math.max(...Object.values(table[q]).flatMap((o) => Object.values(o)));
    maxTotal += best;
    const hit = table[q][answers[q]] || {};
    for (const m of models) points[m] += hit[m] || 0;
  }
  const ranked = models.map((m, i) => ({ model: m, points: points[m], percent: Math.round((points[m] / maxTotal) * 100), order: i }))
    .sort((a, b) => b.points - a.points || a.order - b.order);
  return { ranked, best: ranked[0], maxTotal };
}
export const isComplete = (questions, answers) => questions.every((q) => answers[q.id]);

export function reasonsFor(questions, table, answers, model) {
  return questions.filter((q) => (table[q.id][answers[q.id]] || {})[model] > 0)
    .map((q) => `${q.label} -> "${q.options.find((o) => o.value === answers[q.id]).label}" favours ${model}.`);
}

export const SERVICE_MODELS = ['IaaS', 'PaaS', 'SaaS'];
export const SERVICE_QUESTIONS = [
  { id: 'purpose', label: 'Purpose of your project', options: [['website', 'Hosting a website'], ['app', 'Developing an application'], ['vm', 'Running virtual machines'], ['software', 'Using business software'], ['database', 'Managing databases']] },
  { id: 'control', label: 'Infrastructure control needed', options: [['full', 'Full control'], ['moderate', 'Moderate control'], ['minimal', 'Minimal control']] },
  { id: 'servers', label: 'Do you want to manage servers?', options: [['yes', 'Yes'], ['no', 'No'], ['partially', 'Partially']] },
  { id: 'expertise', label: 'Technical expertise', options: [['beginner', 'Beginner'], ['intermediate', 'Intermediate'], ['advanced', 'Advanced']] },
  { id: 'budget', label: 'Budget', options: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']] },
  { id: 'customization', label: 'Customization needed', options: [['high', 'High'], ['medium', 'Medium'], ['low', 'Low']] },
].map((q) => ({ ...q, options: q.options.map(([value, label]) => ({ value, label })) }));

export const SERVICE_TABLE = {
  purpose: { website: { PaaS: 2, IaaS: 1 }, app: { PaaS: 3 }, vm: { IaaS: 3 }, software: { SaaS: 3 }, database: { PaaS: 2, IaaS: 1 } },
  control: { full: { IaaS: 3 }, moderate: { PaaS: 3 }, minimal: { SaaS: 3 } },
  servers: { yes: { IaaS: 3 }, partially: { PaaS: 3 }, no: { SaaS: 2, PaaS: 1 } },
  expertise: { advanced: { IaaS: 2 }, intermediate: { PaaS: 2 }, beginner: { SaaS: 2, PaaS: 1 } },
  budget: { low: { SaaS: 2, PaaS: 1 }, medium: { PaaS: 2, IaaS: 1 }, high: { IaaS: 2, PaaS: 1 } },
  customization: { high: { IaaS: 2, PaaS: 1 }, medium: { PaaS: 2 }, low: { SaaS: 2 } },
};

export const SERVICE_INFO = {
  IaaS: { summary: 'Rent virtual machines, storage and networks; you manage OS, runtime and apps.',
    advantages: ['Maximum control and customization', 'Pay only for resources used', 'Easy to scale hardware up or down'],
    disadvantages: ['Needs strong admin skills', 'You patch and secure the OS', 'More setup effort'],
    useCases: ['Custom VM workloads', 'Test and dev environments', 'Lift-and-shift of legacy apps'],
    examples: ['AWS EC2', 'Azure Virtual Machines', 'Google Compute Engine'],
    rows: { 'You manage': 'OS, runtime, apps, data', 'Provider manages': 'Hardware, virtualization, network', Control: 'High', 'Ease of use': 'Low', Cost: 'Pay per resource', 'Best for': 'Sysadmins, custom setups' } },
  PaaS: { summary: 'A ready platform to build, run and deploy apps without managing servers.',
    advantages: ['Faster development and deployment', 'No server or OS maintenance', 'Built-in scaling and tooling'],
    disadvantages: ['Less control over the environment', 'Vendor lock-in risk', 'Limited to supported runtimes'],
    useCases: ['Web and API hosting', 'Managed databases', 'CI/CD and app development'],
    examples: ['Render', 'Heroku', 'Google App Engine', 'Azure App Service'],
    rows: { 'You manage': 'Application code and data', 'Provider manages': 'OS, runtime, servers, scaling', Control: 'Medium', 'Ease of use': 'Medium-High', Cost: 'Pay per app/usage', 'Best for': 'Developers' } },
  SaaS: { summary: 'Finished software delivered over the internet, used through a browser or app.',
    advantages: ['No installation or maintenance', 'Lowest effort and quick start', 'Accessible from anywhere'],
    disadvantages: ['Little customization', 'Data held by the provider', 'Depends on internet access'],
    useCases: ['Email and office suites', 'CRM and HR tools', 'Team collaboration'],
    examples: ['Google Workspace', 'Microsoft 365', 'Salesforce', 'Zoom'],
    rows: { 'You manage': 'Only your data and settings', 'Provider manages': 'Everything else', Control: 'Low', 'Ease of use': 'High', Cost: 'Subscription per user', 'Best for': 'End users, businesses' } },
};
export const SERVICE_COMPARE_ROWS = Object.keys(SERVICE_INFO.IaaS.rows);

export const DEPLOY_MODELS = ['Public', 'Private', 'Hybrid', 'Community'];
export const DEPLOY_QUESTIONS = [
  { id: 'sensitivity', label: 'Data sensitivity', options: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']] },
  { id: 'security', label: 'Security requirements', options: [['standard', 'Standard'], ['high', 'High'], ['strict', 'Strict']] },
  { id: 'budget', label: 'Budget', options: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']] },
  { id: 'scalability', label: 'Scalability requirement', options: [['low', 'Low'], ['medium', 'Medium'], ['high', 'High']] },
  { id: 'ownership', label: 'Infrastructure ownership', options: [['none', 'Provider owns it'], ['partial', 'Own some, rent some'], ['full', 'We own it all']] },
  { id: 'regulatory', label: 'Regulatory requirements', options: [['none', 'None'], ['moderate', 'Moderate'], ['strict', 'Strict']] },
  { id: 'shared', label: 'Share infrastructure?', options: [['yes', 'Yes, with anyone'], ['community', 'Only with similar organizations'], ['no', 'No']] },
].map((q) => ({ ...q, options: q.options.map(([value, label]) => ({ value, label })) }));

export const DEPLOY_TABLE = {
  sensitivity: { low: { Public: 3 }, medium: { Public: 1, Hybrid: 2, Community: 1 }, high: { Private: 3, Hybrid: 1 } },
  security: { standard: { Public: 2 }, high: { Hybrid: 2, Private: 2, Community: 1 }, strict: { Private: 3 } },
  budget: { low: { Public: 3, Community: 2 }, medium: { Hybrid: 2, Community: 2, Public: 1 }, high: { Private: 3, Hybrid: 2 } },
  scalability: { low: { Private: 2, Community: 1 }, medium: { Hybrid: 2, Community: 1, Public: 1 }, high: { Public: 3, Hybrid: 2 } },
  ownership: { none: { Public: 3, Community: 1 }, partial: { Hybrid: 3, Community: 2 }, full: { Private: 3 } },
  regulatory: { none: { Public: 3 }, moderate: { Hybrid: 2, Community: 2 }, strict: { Private: 3, Community: 2 } },
  shared: { yes: { Public: 2 }, community: { Community: 3, Hybrid: 1 }, no: { Private: 2 } },
};

export const DEPLOY_INFO = {
  Public: { summary: 'Services run on a provider\'s shared infrastructure and are available over the internet.',
    advantages: ['Lowest cost, pay-as-you-go', 'Near-unlimited scalability', 'No hardware to maintain'],
    disadvantages: ['Less control over data location', 'Shared tenancy concerns', 'May not meet strict regulations'],
    useCases: ['Startups and websites', 'Dev/test', 'Variable workloads'], examples: ['AWS', 'Azure', 'Google Cloud'],
    rows: { Security: 'Standard, provider-managed', 'Cost implication': 'Low, no upfront cost', Scalability: 'Very high', Ownership: 'Provider', Shared: 'Multi-tenant' } },
  Private: { summary: 'Infrastructure dedicated to a single organization, on-premises or hosted.',
    advantages: ['Highest control and security', 'Easier regulatory compliance', 'Predictable performance'],
    disadvantages: ['High capital and running cost', 'Limited scalability', 'Needs skilled staff'],
    useCases: ['Banks and defence', 'Healthcare records', 'Sensitive government data'], examples: ['VMware vSphere', 'OpenStack', 'Azure Stack'],
    rows: { Security: 'Very high, dedicated', 'Cost implication': 'High upfront and operating cost', Scalability: 'Limited by own hardware', Ownership: 'Organization', Shared: 'Single tenant' } },
  Hybrid: { summary: 'Combines private and public clouds so workloads can move between them.',
    advantages: ['Sensitive data stays private', 'Burst to public cloud for peaks', 'Flexible cost balance'],
    disadvantages: ['Complex to design and manage', 'Integration and networking overhead', 'Two environments to secure'],
    useCases: ['Seasonal traffic spikes', 'Gradual cloud migration', 'Mixed-sensitivity data'], examples: ['AWS Outposts', 'Azure Arc', 'Google Anthos'],
    rows: { Security: 'High for private part, standard for public', 'Cost implication': 'Medium', Scalability: 'High via cloud bursting', Ownership: 'Shared between both', Shared: 'Partly' } },
  Community: { summary: 'Infrastructure shared by organizations with common needs, such as policy or compliance.',
    advantages: ['Costs shared among members', 'Common compliance requirements', 'Better security than public'],
    disadvantages: ['Fewer members means less scale', 'Shared governance is harder', 'Capacity limited'],
    useCases: ['Universities and research groups', 'Government agencies', 'Healthcare consortia'], examples: ['Government community clouds', 'University research clouds'],
    rows: { Security: 'High, agreed community policies', 'Cost implication': 'Medium, split among members', Scalability: 'Medium', Ownership: 'Community or third party', Shared: 'Only within community' } },
};
export const DEPLOY_COMPARE_ROWS = Object.keys(DEPLOY_INFO.Public.rows);
