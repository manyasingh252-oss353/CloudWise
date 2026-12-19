# CloudWise – ABES Cloud Service Model and Cost Advisor

## Problem statement
Build a deployable web application that helps users choose a cloud service model (IaaS/PaaS/SaaS) and deployment model (Public/Private/Hybrid/Community), estimate monthly cost on a fictional ABES Cloud rate card, and understand auto-scaling, with a personal variant per student roll number.

## Objectives
Recommend models from real user inputs, calculate costs correctly, simulate 24-hour auto-scaling reproducibly, and teach core cloud concepts.

## Cloud concepts demonstrated
On-demand self-service, broad network access, resource pooling, virtualization, rapid elasticity, measured service, IaaS/PaaS/SaaS, four deployment models, cloud economics, pay-as-you-go, auto-scaling and utilization.

## Technology stack
React + Vite, JavaScript, Tailwind CSS 3, React Router, Lucide React, Recharts; Node.js + Express (REST); Vercel Services (frontend and backend in one project), GitHub. **No database**: no feature needs persistence.

## Architecture
```mermaid
flowchart TD
  U[User] --> F[React Frontend on Vercel]
  F --> S[Service Recommendation Engine]
  F --> D[Deployment Recommendation Engine]
  F --> C[Cost Calculation Engine]
  F --> A[Auto-Scaling Simulation Engine]
  F --> P[Personal Variant Generator]
  F -->|GET /api/health| B[Express API on Vercel]
```
| Layer | Technology / service | Responsibility |
|---|---|---|
| Frontend | React + Vite on Vercel | UI and all four engines (pure JS functions in `frontend/src/utils`) |
| Backend | Express on Vercel | `GET /api/health`; public only through the `/api/*` rewrite |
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
Run these commands in separate terminals:
```bash
cd cloudwise/backend && npm install && npm start
# Backend: http://localhost:5000/api/health

cd cloudwise/frontend && npm install && npm run dev
# Frontend: http://localhost:5173
```
For local frontend development, Vite proxies are not currently configured; the dashboard health check expects the same-origin `/api/health` route. Use `vercel dev` from the repository root to run both Vercel services together locally, after installing the Vercel CLI and linking the project.

## Environment variables
No frontend API URL is needed: the dashboard uses the same-origin `/api/health` path. `PORT` is used by the backend for local development; Vercel supplies the runtime port.

## API documentation
`GET /api/health` → 200 `{ "status": "ok", "application": "CloudWise", "version": "1.0.0" }`

## Deployment on Vercel
1. Import this GitHub repository into Vercel.
2. Set the project root directory to the repository root (do not set it to `cloudwise/frontend`).
3. Keep the root `vercel.json` in place. It defines two services: `backend` (Express) and `frontend` (Vite).
4. Deploy the project. The frontend is public at `/`; the backend is reached through the public `/api/*` rewrite. There are no service bindings because the browser calls the public same-origin API path; no backend-to-backend calls exist.
5. Verify the dashboard reports the backend as online and visit `/api/health` to confirm the JSON response.

## Testing
```bash
cd cloudwise/frontend && npm test
cd cloudwise/backend && npm test
cd cloudwise/frontend && npm run build
``
The backend health test should be updated to request `/api/health` if it currently expects the old `/health` path.

## Screenshots
_Add your own screenshots here after running the app._

## Links (fill in after you deploy; do not invent)
- Live application URL: _TBD_
- Health endpoint URL: _TBD_
- GitHub repository: https://github.com/manyasingh252-oss353/CloudWise
- Demo video (2–3 min): _TBD_

## Limitations and future work
Recommendation weights are hand-tuned rules; traffic data is a fixed synthetic dataset; no authentication or database; add saved scenarios (Supabase), PDF export and real provider pricing.

## AI tools declaration
This project was generated with assistance from Claude (Anthropic) and reviewed by the student. _Student: update with your own accurate declaration._ Original-work declaration: _to be signed by the student._

## Submission details
Roll number: _TBD_ · Name: _TBD_ · Section: _TBD_ · Problem: CloudWise
