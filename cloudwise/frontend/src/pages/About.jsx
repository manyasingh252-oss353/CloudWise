import { Card, PageHeader } from '../components/UI.jsx';
import { DISCLAIMER } from '../config/rateCard.js';

const LAYERS = [['Frontend (React + Vite)', 'All recommendation, cost, scaling and variant logic runs in the browser; hosted on Vercel'], ['Backend (Express)', 'GET /health endpoint; hosted on Render free tier'], ['Database', 'Not used. No feature needs persistence, so none was added'], ['Source control', 'GitHub']];
const DIAGRAM = `flowchart TD
  U[User] --> F[React Frontend on Vercel]
  F --> S[Service Recommendation Engine]
  F --> D[Deployment Recommendation Engine]
  F --> C[Cost Calculation Engine]
  F --> A[Auto-Scaling Simulation Engine]
  F --> P[Personal Variant Generator]
  F -->|GET /health| B[Express API on Render]`;

export default function About() {
  return (<><PageHeader title="About CloudWise" subtitle="ABES Cloud Service Model and Cost Advisor, built for a college cloud computing hackathon." />
    <div className="space-y-6">
      <Card title="Cloud services used per layer"><ul className="text-sm space-y-1">{LAYERS.map(([a, b]) => <li key={a}><b>{a}:</b> {b}</li>)}</ul></Card>
      <Card title="Architecture (Mermaid source)"><pre className="text-xs bg-slate-50 rounded-lg p-3 overflow-x-auto">{DIAGRAM}</pre><p className="text-xs text-slate-500 mt-2">Rendered version is in README.md on GitHub.</p></Card>
      <Card title="Notes"><ul className="list-disc pl-5 text-sm space-y-1"><li>{DISCLAIMER}</li><li>Personal variant formulas are suggested, not official, and live in <code>src/config/variantFormulas.js</code>.</li><li>Built with AI assistance; see the AI tools declaration in the README.</li></ul></Card>
    </div></>);
}
