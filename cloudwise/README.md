# CloudWise – ABES Cloud Service Model and Cost Advisor

## Problem statement
Build a deployable web application that helps users choose a cloud service model (IaaS/PaaS/SaaS) and deployment model (Public/Private/Hybrid/Community), estimate monthly cost on a fictional ABES Cloud rate card, and understand auto-scaling, with a personal variant per student roll number.

## Objectives
Recommend models from real user inputs, calculate costs correctly, simulate 24-hour auto-scaling reproducibly, and teach core cloud concepts.

## Cloud concepts demonstrated
On-demand self-service, broad network access, resource pooling, virtualization, rapid elasticity, measured service, IaaS/PaaS/SaaS, four deployment models, cloud economics, pay-as-you-go, auto-scaling and utilization.

## Technology stack
React + Vite, JavaScript, Tailwind CSS 3, React Router, Lucide React, Recharts; Node.js + Express (REST); Vercel (frontend), Render (backend), GitHub. **No database**: no feature needs persistence.

## Architecture
```mermaid
flowchart TD
  U[User] --> F[React Frontend on Vercel]
  F --> S[Service Recommendation Engine]
  F --> D[Deployment Recommendation Engine]
  F --> C[Cost Calculation Engine]
  F --> A[Auto-Scaling Simulation Engine]
  F --> P[Personal Variant Generator]
  F -->|GET /health| B[Express API on Render]
```
| Layer | Technology / service | Responsibility |
|---|---|---|
| Frontend | React on Vercel | UI and all four engines (pure JS functions in `frontend/src/utils`) |
| Backend | Express on Render | `GET /health` |
| Database | none | not required |

## Features
Dashboard (live summary of all inputs), Service Model Advisor (6 questions, weighted scoring), Deployment Model Advisor (7 questions), Cost Calculator (validation, pie chart, VM-size comparison, annual cost, saving tips), 24-hour Auto-Scaling Simulator (play/pause/reset, two charts, summary stats), Concepts, About, Personal Variant generator.

## Personal variant formulas (R = last two digits of roll number)
**Suggested formulas only, not official.** Replace them in `frontend/src/config/variantFormulas.js` when faculty provides official ones.
| Parameter | Formula |
|---|---|
| Initial VM count | 2 + (R mod 5) |
| Storage GB | 50 + 10 × (R mod 10) |
| Daily usage hours | 8 + (R mod 9) |
| Bandwidth GB | 100 + 20 × (R mod 10) |
| Peak traffic multiplier | 1.5 + 0.1 × (R mod 6) |
| Minimum instances | 1 + (R mod 3) |

The multiplier applies to hours 09:00–17:00 of the simulator. If initial < minimum, initial is raised to the minimum.

## ABES Cloud rate card (fictional, educational)
Small/Medium/Large VM ₹2/₹5/₹10 per hour; storage ₹0.50/GB/month; database Basic/Standard/Advanced ₹300/₹700/₹1,500 per month; bandwidth ₹1/GB; support Basic free, Standard ₹200/month. Config: `frontend/src/config/rateCard.js`.

## Installation and local run
```bash
cd backend && npm install && npm start      # http://localhost:5000/health
cd frontend && npm install && npm run dev   # http://localhost:5173
```

## Environment variables
See `.env.example`. `VITE_API_URL` (frontend) points to the backend for the dashboard status badge; `PORT` (backend) is set automatically by Render.

## API documentation
`GET /health` → 200 `{ "status": "ok", "application": "CloudWise", "version": "1.0.0" }`

## Deployment (free tiers only; check current limits first; never enter card details)
1. Push to GitHub. 2. **Render**: New Web Service, root `backend`, build `npm install`, start `npm start`, Free plan. 3. **Vercel**: import repo, root `frontend`, framework Vite, add `VITE_API_URL` = Render URL. 4. Open `<render-url>/health` and confirm the JSON.
Render free services sleep when idle, so the first request can take about a minute; open /health before the demo.

## Testing
```bash
cd frontend && npm test   # 18 tests: service/deployment recommendations, cost formulas, variants, scaling limits, invalid input
cd backend && npm test    # health endpoint
```
Last local run: all frontend (18) and backend (1) tests passed and `npm run build` succeeded. No deployment has been done yet.

## Screenshots
_Add your own screenshots here after running the app._

## Links (fill in after you deploy; do not invent)
- Live application URL: _TBD_
- Health endpoint URL: _TBD_
- GitHub repository: _TBD_
- Demo video (2–3 min): _TBD_

## Limitations and future work
Recommendation weights are hand-tuned rules; traffic data is a fixed synthetic dataset; no authentication or database; add saved scenarios (Supabase), PDF export and real provider pricing.

## AI tools declaration
This project was generated with assistance from Claude (Anthropic) and reviewed by the student. _Student: update with your own accurate declaration._ Original-work declaration: _to be signed by the student._

## Submission details
Roll number: _TBD_ · Name: _TBD_ · Section: _TBD_ · Problem: CloudWise
