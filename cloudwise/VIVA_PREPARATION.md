# CloudWise Viva Preparation

## A. 20 basic cloud computing questions
1. **What is cloud computing?** On-demand delivery of computing (servers, storage, databases, software) over the internet with pay-per-use pricing.
2. **Five essential characteristics?** On-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.
3. **What is virtualization?** A hypervisor splits one physical machine into isolated virtual machines.
4. **Why does virtualization matter?** It enables resource pooling, fast provisioning and better hardware utilization.
5. **What is resource pooling?** Provider resources serve many tenants, assigned dynamically.
6. **What is multi-tenancy?** Several customers share the same infrastructure with logical isolation.
7. **Scalability vs elasticity?** Scalability is ability to grow; elasticity is automatic growing and shrinking with demand.
8. **Vertical vs horizontal scaling?** Vertical = bigger machine; horizontal = more machines. CloudWise simulates horizontal.
9. **What is IaaS?** Rented virtual infrastructure (VMs, storage, network), e.g. EC2.
10. **What is PaaS?** Platform to deploy apps without managing servers, e.g. Render.
11. **What is SaaS?** Complete software used via browser, e.g. Gmail.
12. **Public cloud?** Shared provider infrastructure open to anyone.
13. **Private cloud?** Dedicated to one organization.
14. **Hybrid cloud?** Private plus public, connected; allows cloud bursting.
15. **Community cloud?** Shared by organizations with common requirements.
16. **What is pay-as-you-go?** Billing only for metered usage, no upfront hardware.
17. **CapEx vs OpEx?** Cloud converts upfront capital spend into operating expense.
18. **What is measured service?** Usage is metered and reported, enabling billing and optimization.
19. **What is vendor lock-in?** Difficulty moving away from a provider's proprietary services.
20. **What is the shared responsibility model?** Provider secures the cloud itself; customer secures what they put in it.

## B. 15 CloudWise implementation questions
1. **Why this stack?** React for interactive UI, Vite for fast builds, Express for a tiny REST API, all free to host.
2. **Where does logic live?** In pure functions in `frontend/src/utils`, so they are testable without the UI.
3. **Why no database?** Nothing needs to persist; adding one would add complexity and a failure point.
4. **How is state shared across pages?** React Context (`AppContext`), which lets the dashboard reflect every page.
5. **How do you validate input?** `validateCostInput` and `validateScaleConfig` return per-field errors; UI blocks results until valid.
6. **Where are prices?** Only `config/rateCard.js`.
7. **Where are variant formulas?** Only `config/variantFormulas.js`, so official formulas are a one-file change.
8. **How does the variant populate other pages?** `applyVariant` merges mapped values into cost and scale state.
9. **What if initial < minimum from the variant?** Initial is raised to the minimum.
10. **How are tests run?** Node's built-in test runner, no extra dependencies.
11. **How is routing done?** React Router; `vercel.json` rewrites all paths to index.html so refresh works.
12. **How is responsiveness done?** Tailwind breakpoints, off-canvas sidebar on mobile.
13. **How do charts work?** Recharts `ResponsiveContainer` with data from the engines.
14. **How do you prevent negative values?** Validation rejects them before any calculation.
15. **What does the dashboard health badge do?** Calls `GET /health` on `VITE_API_URL` and shows online/offline.

## C. 10 cost calculation questions
1. **Compute formula?** VMs × hourly rate × hours/day × days.
2. **Example?** 2 medium VMs, 8 h, 30 days = 2×5×8×30 = ₹2,400.
3. **Storage formula?** GB × ₹0.50 (100 GB = ₹50).
4. **Database cost?** Fixed monthly rate of the selected tier.
5. **Bandwidth?** GB × ₹1.
6. **Total?** Compute + storage + database + bandwidth + support. The example with Standard DB and support: 2400+50+700+100+200 = ₹3,450.
7. **Annual cost?** Monthly × 12 = ₹41,400 (simple estimate, no discounts).
8. **Which component usually dominates?** Compute.
9. **How can cost be reduced?** Right-size VMs, shut down off-hours, auto-scale, trim storage and bandwidth.
10. **Are prices real?** No, fictional educational rates, stated in the UI.

## D. 10 auto-scaling questions
1. **What is auto-scaling?** Automatically adjusting instance count to demand.
2. **Utilization formula?** Demand ÷ (instances × requests per instance) × 100.
3. **Scale-up rule?** If utilization > scale-up threshold, jump to ceil(demand ÷ (capacity per instance × threshold)), capped at max.
4. **Scale-down rule?** If utilization stays below the down threshold for 2 consecutive hours, reduce to the target, not below min.
5. **Why wait 2 hours to scale down?** Avoids flapping from short dips (hysteresis).
6. **How are limits enforced?** Every target passes through `clamp(min, max)`; tests check this.
7. **Is it reproducible?** Yes, fixed dataset and no randomness.
8. **What is the dataset?** Low at night, rising in the morning, peak 09:00–17:00, tapering in the evening.
9. **What if max is too low?** Demand exceeds capacity; hours are flagged overloaded.
10. **Cost?** Total instance-hours × Medium VM rate.

## E. 10 deployment and architecture questions
1. **Why Vercel?** Free static hosting, Git integration, global CDN.
2. **Why Render?** Free Node web service for the API.
3. **Cold start?** Free Render services sleep when idle; first request is slow.
4. **Purpose of /health?** Lets monitors, load balancers and evaluators confirm the service is up.
5. **What does /health return?** 200 `{status:"ok", application:"CloudWise", version:"1.0.0"}`.
6. **Which layers are frontend/backend/database?** Engines and UI are frontend; health is backend; database none.
7. **Which service model is each platform?** Vercel and Render are PaaS; GitHub is SaaS.
8. **Which deployment model?** Public cloud.
9. **CORS?** Backend enables CORS so the browser frontend can call it.
10. **Secrets?** None needed; env vars are kept in `.env`, which is git-ignored.

## Detailed answers to the ten required questions
1. **Why CloudWise?** It covers every course topic (service models, deployment models, economics, elasticity) in one demo, with calculations I can verify by hand.
2. **IaaS vs PaaS vs SaaS?** IaaS gives virtual hardware (you manage OS up); PaaS gives a runtime platform (you manage code); SaaS gives finished software (you manage only data). Control falls and convenience rises from IaaS to SaaS.
3. **Four deployment models?** Public (shared, open), Private (one organization), Hybrid (both, linked), Community (shared by organizations with common needs).
4. **How does the recommendation engine work?** Each answer adds weighted points to models in a table (`SERVICE_TABLE`, `DEPLOY_TABLE`). Scores are summed, divided by the maximum possible, ranked, and ties go to list order. Reasons are the answers that contributed points to the winner. Different answers give different results (tested for all 7 outcomes).
5. **Monthly cost?** Compute + storage + database + bandwidth + support using the rate card; annual is ×12.
6. **Auto-scaling algorithm?** For each hour compute demand, utilization and a target instance count; scale up immediately above the upper threshold, scale down after two low hours, always clamped to min/max, then record instances, utilization and cost.
7. **800 simultaneous users?** The frontend is static files on a CDN, and all logic runs in each user's browser, so it handles 800 users easily. The only server load is `/health`, which is trivial. On Render free tier, cold starts are the main risk; mitigate with an uptime ping.
8. **Improve scalability?** Put the API behind a load balancer with multiple instances, add caching and a CDN, use a paid always-on plan, add a managed database only if persistence is needed.
9. **Why this platform?** Zero cost (college policy), simple Git deploys, free HTTPS, matches the PaaS concept.
10. **Purpose of /health?** A cheap endpoint to verify the process is alive; used by load balancers, monitors and evaluators.

## Three live code changes
1. **Change a price:** edit `frontend/src/config/rateCard.js`, e.g. `medium: 6`. Cost calculator and simulator update.
2. **Change a variant formula:** edit `frontend/src/config/variantFormulas.js`, e.g. storage to `60 + 5 * (R % 10)`. Dashboard and calculator update; update the test for R=47.
3. **Change scale-down patience:** in `frontend/src/utils/autoScaling.js` set `DOWN_HOURS_REQUIRED = 1` and watch scale-down events increase.
