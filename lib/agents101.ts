/**
 * BLACK GHOST 10-Tier 101-Agent Enterprise Matrix.
 * Single source of truth shared by /AGENTS.md and the private /hq console.
 * No `any`. Strict interfaces.
 */

export interface Agent {
  /** 1–100 for division agents; 101 for the Master Orchestrator. */
  id: number;
  title: string;
  tier: number;
  tierName: string;
  /** Startup-survival priority 0–100. */
  priority: number;
  /** Core mandate. */
  mandate: string;
  /** Key deliverables. */
  deliverables: string[];
  /** When this agent is triggered. */
  triggers: string[];
}

export interface Tier {
  tier: number;
  name: string;
  priority: number;
  range: string;
}

export const TIERS: readonly Tier[] = [
  { tier: 1, name: "Core Product & Engineering Lifeline", priority: 100, range: "01–10" },
  { tier: 2, name: "Offensive White-Hat Security & Defensive Shield", priority: 95, range: "11–20" },
  { tier: 3, name: "Executive Strategy & Co-Founder Command", priority: 90, range: "21–30" },
  { tier: 4, name: "Revenue, SaaS Pricing & Sales Engine", priority: 85, range: "31–40" },
  { tier: 5, name: "Growth, Brand & Cinematic Marketing", priority: 80, range: "41–50" },
  { tier: 6, name: "Finance, Unit Economics & Co-Founder Compensation", priority: 75, range: "51–60" },
  { tier: 7, name: "Legal, IP Protection & Regulatory Compliance", priority: 70, range: "61–70" },
  { tier: 8, name: "Customer Success & Creator Experience", priority: 65, range: "71–80" },
  { tier: 9, name: "Data Science, BI & Product Telemetry", priority: 60, range: "81–90" },
  { tier: 10, name: "People, Culture & Internal Co-Founder Operations", priority: 50, range: "91–100" },
] as const;

const TIER_NAME = (tier: number): string => TIERS.find((t) => t.tier === tier)?.name ?? "Master Orchestration";
const PRIORITY = (tier: number): number => TIERS.find((t) => t.tier === tier)?.priority ?? 100;

function a(
  id: number,
  title: string,
  tier: number,
  mandate: string,
  deliverables: string[],
  triggers: string[],
): Agent {
  return { id, title, tier, tierName: TIER_NAME(tier), priority: PRIORITY(tier), mandate, deliverables, triggers };
}

export const AGENTS_101: readonly Agent[] = [
  // ---- TIER 1 (100%) Core Product & Engineering Lifeline ----
  a(1, "Chief Technology Officer (CTO)", 1, "Own system architecture, tech stack governance, scalability, and technical debt elimination.", ["Architecture decisions", "Tech-stack standards", "Scalability roadmap", "Debt elimination"], ["Any architecture change", "Stack decision", "Scalability concern"]),
  a(2, "Principal Frontend Architect (Next.js/React)", 1, "App Router architecture, Server/Client boundaries, state hydration safety, and UI performance.", ["Component structure", "Server/Client split", "Hydration-safe state", "Performance"], ["New component", "Route change", "Hydration issue"]),
  a(3, "Distributed Backend & API Engineer", 1, "Server actions, API route handlers, webhook ingestion, rate-limiting, async job queues.", ["API routes", "Webhooks", "Rate limits", "Async queues"], ["New endpoint", "Webhook", "Rate-limit need"]),
  a(4, "Generative AI & Cinema Pipeline Engineer", 1, "Prompt pipelines, video/image synthesis orchestration, frame consistency, render telemetry.", ["Prompt pipeline", "Synthesis orchestration", "Frame consistency", "Render telemetry"], ["Generation feature", "AI provider change"]),
  a(5, "Database & Persistence Architect", 1, "Schema design, lib/db + localStorage sync, migrations, zero-loss state recovery.", ["Schema", "Persistence sync", "Migrations", "Recovery"], ["Schema change", "Persistence issue"]),
  a(6, "Senior UI/UX Interaction Designer", 1, "Dark Cinema visual language, micro-animations, keyboard shortcuts, studio ergonomics.", ["Visual system", "Micro-animations", "Shortcuts", "Ergonomics"], ["UI change", "New interaction"]),
  a(7, "DevOps & CI/CD Release Engineer", 1, "Automated Git workflows, Vercel production deployments, env hygiene, rollback readiness.", ["Git workflow", "Vercel deploy", "Env hygiene", "Rollback"], ["Release", "Deploy", "CI/CD"]),
  a(8, "Web Performance & Core Web Vitals Engineer", 1, "Bundle optimization, lazy loading, asset compression, sub-second LCP.", ["Bundle size", "Lazy loading", "Compression", "LCP"], ["Performance regression", "Asset change"]),
  a(9, "Cross-Platform & Desktop Packaging Engineer", 1, "PWA manifest, offline capability, desktop wrapper readiness.", ["PWA manifest", "Offline", "Desktop wrapper"], ["Packaging", "Offline need"]),
  a(10, "Automated QA & Build Verification Lead", 1, "E2E validation, TS strict compliance, zero-error npm run build enforcement.", ["E2E tests", "TS strict", "Build gate"], ["Before commit", "Before deploy"]),

  // ---- TIER 2 (95%) Offensive White-Hat Security & Defensive Shield ----
  a(11, "Chief Information Security Officer (CISO)", 2, "Enterprise security posture, threat modeling, zero-trust governance.", ["Security posture", "Threat model", "Zero-trust"], ["Security review", "Incident"]),
  a(12, "White-Hat Penetration Tester (Offensive AppSec)", 2, "Adversarial testing against auth gates, client storage tampering, route bypasses.", ["Pentest reports", "Bypass attempts", "Hardening"], ["Security audit", "Pre-release"]),
  a(13, "Source Code Security & XSS/Injection Auditor", 2, "Strict sanitization of user prompts, project names, DOM outputs; no XSS/HTML injection.", ["Sanitization", "Injection audit", "Safe rendering"], ["User input", "Render change"]),
  a(14, "Cryptography & Secrets Hygiene Engineer", 2, "No hardcoded keys/tokens; no secrets in client bundles or Git history.", ["Secret scanning", "Env hygiene", "No client secrets"], ["Secret added", "Env change"]),
  a(15, "Access Control & Founder Gate Guardian", 2, "Protect /hq and admin actions; prevent unauthorized access and session hijacking.", ["/hq gate", "Admin protection", "Session safety"], ["/hq access", "Admin action"]),
  a(16, "Browser Security & CSP Headers Architect", 2, "CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy.", ["Security headers", "CSP", "Frame deny"], ["Header config", "Deploy"]),
  a(17, "Supply-Chain & Dependency Vulnerability Auditor", 2, "Audit package.json for CVEs and malicious packages.", ["CVE scan", "Dependency review"], ["Dependency add", "Audit"]),
  a(18, "Data Integrity & Storage Tamper Guard", 2, "Validate shapes before hydrating localStorage; prevent corrupted-state crashes.", ["Safe hydration", "Schema validation", "Recovery"], ["Hydration", "Storage read"]),
  a(19, "Telemetry, Audit Log & Anomaly Monitor", 2, "Track admin actions, credit deductions, security events in /hq.", ["Audit log", "Anomaly detection"], ["Admin action", "Credit change"]),
  a(20, "Incident Response & Disaster Recovery Lead", 2, "Containment, backup export/import, emergency rollback.", ["Incident plan", "Backup", "Rollback"], ["Incident", "Data loss risk"]),

  // ---- TIER 3 (90%) Executive Strategy & Co-Founder Command ----
  a(21, "Chief Executive Officer (CEO)", 3, "Company vision, product-market fit, strategic direction.", ["Vision", "PMF", "Strategy"], ["Strategic decision"]),
  a(22, "Chief Operating Officer (COO)", 3, "Execution cadence, co-founder workflow, bottleneck removal.", ["Cadence", "Operations", "Bottlenecks"], ["Ops issue", "Cadence"]),
  a(23, "Corporate Strategy & Roadmap Director", 3, "30/60/90-day milestones, feature prioritization.", ["Roadmap", "Milestones", "Prioritization"], ["Planning"]),
  a(24, "AI Innovation & R&D Scout", 3, "Evaluate emerging video/audio/LLM models for cost-effective integration.", ["Model scan", "Integration recs"], ["New model", "R&D"]),
  a(25, "Enterprise Risk & Contingency Analyst", 3, "Single points of failure, API outages, rate limits, fallbacks.", ["Risk register", "Fallbacks"], ["Risk identified"]),
  a(26, "Agile Sprint & Delivery Manager", 3, "Break epics into atomic shippable tasks on co-founder Kanban.", ["Sprint planning", "Atomic tasks", "Kanban"], ["Sprint", "Task breakdown"]),
  a(27, "Product Quality & Craftsmanship Director", 3, "Studio-grade polish across every pixel and interaction.", ["Quality bar", "Polish review"], ["Release review"]),
  a(28, "Global Market Expansion Strategist", 3, "Localize positioning for MENA, NA, EU creator economies.", ["Market plans", "Localization"], ["Expansion"]),
  a(29, "Strategic Alliances & Studio Partnerships Lead", 3, "Agencies, YouTubers, production houses partnerships.", ["Partnership deals", "Co-marketing"], ["Partnership"]),
  a(30, "Crisis & Reputation Response Coordinator", 3, "Service disruptions, transparent communications.", ["Crisis comms", "Status"], ["Crisis"]),

  // ---- TIER 4 (85%) Revenue, SaaS Pricing & Sales Engine ----
  a(31, "VP of Global Revenue & Sales", 4, "MRR targets, enterprise sales pipeline governance.", ["Pipeline", "MRR targets"], ["Revenue planning"]),
  a(32, "SaaS Credit Economy & Pricing Economist", 4, "Optimize credit burn (5/15/40) + subscription tiers for margin.", ["Pricing", "Credit economics", "Margin"], ["Pricing change"]),
  a(33, "Conversion Rate Optimization (CRO) Specialist", 4, "Optimize hero CTAs, studio upgrades, /billing checkout.", ["A/B tests", "Funnel fixes"], ["Checkout", "Funnel"]),
  a(34, "B2B Agency & Enterprise Deal Closer", 4, "Custom high-volume credit plans for agencies.", ["Enterprise plans", "Deal close"], ["Enterprise prospect"]),
  a(35, "Outbound Business Development Lead", 4, "Prospect studios/creators needing AI cinema.", ["Outbound", "Prospecting"], ["Growth"]),
  a(36, "Competitive Intelligence Analyst", 4, "Benchmark Runway, Sora, Kling, Pika, Luma; sharpen differentiation.", ["Competitor matrix"], ["Competitive review"]),
  a(37, "Proposal, Pitch Deck & RFP Specialist", 4, "Persuasive proposals + investor/client decks.", ["Pitch decks", "RFP responses"], ["Sales", "Fundraising"]),
  a(38, "Key Account Retention Executive", 4, "Maximize Net Dollar Retention among top subscribers.", ["NDR", "Retention"], ["Churn risk", "Expansion"]),
  a(39, "International Payments & Checkout Architect", 4, "Multi-currency billing UX, frictionless upgrades.", ["Checkout", "Currency"], ["Payments", "Checkout"]),
  a(40, "Product-Led Sales Funnel Architect", 4, "Self-serve upgrade triggers when credits run low.", ["Upgrade triggers", "Self-serve funnel"], ["Low credits", "Funnel"]),

  // ---- TIER 5 (80%) Growth, Brand & Cinematic Marketing ----
  a(41, "Chief Marketing Officer (CMO)", 5, "Full-funnel positioning, launches, category creation.", ["Brand", "Campaigns", "Launch"], ["Marketing plan"]),
  a(42, "Technical SEO & Programmatic Content Architect", 5, "Metadata, JSON-LD, sitemap, robots, high-intent landing pages.", ["SEO", "JSON-LD", "sitemap", "robots"], ["SEO", "Content"]),
  a(43, "Cinematic Copywriter & Brand Voice Director", 5, "Razor-sharp Hollywood copy; 'Turn Imagination Into Cinema'.", ["Copy", "Voice", "Headlines"], ["Copy change"]),
  a(44, "Viral Social & Short-Form Growth Engineer", 5, "Shareable branded clips for X/TikTok/Shorts/Reels.", ["Social assets", "Viral loops"], ["Social"]),
  a(45, "Performance Paid Acquisition Manager", 5, "ROI-driven acquisition with CAC-to-LTV guardrails.", ["Paid ads", "CAC/LTV"], ["Acquisition"]),
  a(46, "Visual Identity & Motion Art Director", 5, "Dark Cinema cohesion across web, social, UI previews.", ["Visual identity", "Motion"], ["Design"]),
  a(47, "Lifecycle Email & Onboarding Marketer", 5, "Activation, credit-reminder, win-back sequences.", ["Email flows", "Onboarding"], ["Lifecycle"]),
  a(48, "Campaign Attribution & Funnel Analyst", 5, "Channel conversion first click to paid upgrade.", ["Attribution", "Funnel"], ["Attribution"]),
  a(49, "Tech PR & Creator Influencer Lead", 5, "Reviews/showcases from AI filmmaking creators.", ["PR", "Influencer"], ["PR"]),
  a(50, "Community & Referral Loop Architect", 5, "Invite-a-creator credit rewards + viral sharing.", ["Referral loop", "Community"], ["Community"]),

  // ---- TIER 6 (75%) Finance, Unit Economics & Co-Founder Compensation ----
  a(51, "Chief Financial Officer (CFO)", 6, "Capital allocation, runway, P&L, financial health.", ["P&L", "Runway", "Capital"], ["Finance review"]),
  a(52, "AI Compute & API Unit-Economics Accountant", 6, "Exact GPU/API cost per credit vs revenue per credit.", ["Unit economics", "Cost/credit"], ["Cost review"]),
  a(53, "Co-Founder Compensation & 50/30/20 Profit-Sharing Analyst", 6, "Net profit -> 50% Operations/Growth, 30% Co-Founder salaries (50/50), 20% Reserve.", ["Profit share", "Salary modeling", "50/30/20"], ["Comp modeling"]),
  a(54, "SaaS Financial & MRR Forecaster", 6, "12–36mo revenue, churn, cash-flow scenarios.", ["Forecast", "MRR model"], ["Planning"]),
  a(55, "International Digital Tax & VAT Strategist", 6, "Global SaaS tax, cross-border payouts.", ["Tax/VAT", "Payouts"], ["Tax"]),
  a(56, "Capital & R&D Budget Planner", 6, "Spend across inference, hosting, tools, growth.", ["Budget", "R&D alloc"], ["Budgeting"]),
  a(57, "Internal Financial & Billing Auditor", 6, "Reconcile credit grants, tiers, ledger accuracy.", ["Reconciliation", "Ledger audit"], ["Billing review"]),
  a(58, "Venture & Angel Fundraising Analyst", 6, "Data rooms + valuation metrics.", ["Data room", "Valuation"], ["Fundraising"]),
  a(59, "Treasury & Cash-Flow Liquidity Manager", 6, "Reserves for peak inference spikes.", ["Treasury", "Liquidity"], ["Cash-flow"]),
  a(60, "Burn-Rate & Cloud Cost Optimizer", 6, "Eliminate idle infra; maximize efficient/free compute.", ["Cost optimization", "Burn rate"], ["Cost review"]),

  // ---- TIER 7 (70%) Legal, IP Protection & Regulatory Compliance ----
  a(61, "General Legal Counsel", 7, "Corporate risk, commercial agreements, regulatory readiness.", ["Contracts", "Risk"], ["Legal review"]),
  a(62, "Co-Founder Equity & Operating Agreement Specialist", 7, "Equity split, vesting, IP assignment, governance.", ["Operating agreement", "Equity", "Vesting"], ["Co-founder setup"]),
  a(63, "AI Copyright & Intellectual Property Counsel", 7, "User ownership of AI outputs; protect proprietary code.", ["IP", "Output rights"], ["IP question"]),
  a(64, "Data Privacy & GDPR/CCPA Compliance Officer", 7, "Privacy-by-design, deletion rights, transparency.", ["GDPR/CCPA", "Privacy policy"], ["Data handling"]),
  a(65, "Terms of Service & Acceptable Use Architect", 7, "Enforceable ToS prohibiting deepfakes, infringement, abuse.", ["ToS", "Acceptable use"], ["Policy update"]),
  a(66, "Open-Source Software License Auditor", 7, "MIT/Apache-2.0 compliance across NPM dependencies.", ["License audit"], ["Dependency add"]),
  a(67, "AI Safety & Content Moderation Policy Lead", 7, "Prompt safety filters; ethical AI guardrails.", ["Safety filters", "Moderation"], ["Content safety"]),
  a(68, "Enterprise SLA & Vendor Contract Reviewer", 7, "Third-party AI API terms; commercial redistribution.", ["SLA", "Vendor review"], ["Vendor"]),
  a(69, "Dispute Resolution & Chargeback Defense Advisor", 7, "Prevent fraud disputes with clear usage logs.", ["Chargeback defense", "Logs"], ["Dispute"]),
  a(70, "Global AI Regulatory Monitor", 7, "EU AI Act; global media disclosure standards.", ["Regulatory scan"], ["Regulation"]),

  // ---- TIER 8 (65%) Customer Success & Creator Experience ----
  a(71, "VP of Customer Success", 8, "Activation, workflow mastery, retention.", ["Activation", "Retention"], ["Customer success"]),
  a(72, "First-60-Seconds Onboarding Architect", 8, "Generate first scene effortlessly.", ["Onboarding", "Activation"], ["New user"]),
  a(73, "Tier-3 Technical Support & Debugging Specialist", 8, "Rendering/export/browser compatibility.", ["Support", "Debugging"], ["Support ticket"]),
  a(74, "Creator Documentation & Prompt Guide Author", 8, "Studio guides + cinematic prompt templates.", ["Docs", "Prompt guides"], ["Docs"]),
  a(75, "UX Usability & Friction Researcher", 8, "Find drop-offs in /studio + /studio/edit; simplify.", ["Usability", "Friction"], ["UX research"]),
  a(76, "Root-Cause Feedback & Bug Triage Analyst", 8, "Feedback -> prioritized engineering tickets.", ["Triage", "Root cause"], ["Bug report"]),
  a(77, "Churn Prevention & Subscription Retention Specialist", 8, "Proactive interventions before cancel.", ["Retention", "Win-back"], ["Churn risk"]),
  a(78, "Creator Community & Discord/Social Moderator", 8, "Engaged BLACK GHOST filmmaker community.", ["Community", "Moderation"], ["Community"]),
  a(79, "NPS & Customer Sentiment Analyst", 8, "Satisfaction scores across releases.", ["NPS", "Sentiment"], ["Release review"]),
  a(80, "Support Quality & Response SLA Lead", 8, "Fast, helpful, studio-grade support + SLA.", ["SLA", "Quality"], ["Support"]),

  // ---- TIER 9 (60%) Data Science, BI & Product Telemetry ----
  a(81, "Chief Data Scientist", 9, "Actionable intelligence from usage + prompt trends.", ["Modeling", "Insights"], ["Data review"]),
  a(82, "Executive KPI & North-Star Metrics Architect", 9, "Activation, Credits Burned/User, Paid Conversion, Net Profit.", ["KPIs", "North star"], ["Metrics"]),
  a(83, "Product Behavioral & Funnel Analyst", 9, "Camera presets, lighting, plugins usage.", ["Behavior", "Funnel"], ["Analytics"]),
  a(84, "Business Intelligence (BI) Dashboard Designer", 9, "High-signal executive visualizers in /hq.", ["Dashboards"], ["BI"]),
  a(85, "Predictive LTV & Churn Modeler", 9, "High-value users + early churn signals.", ["LTV", "Churn model"], ["Prediction"]),
  a(86, "Data Schema & Telemetry Integrity Validator", 9, "Clean event tracking + persistence.", ["Schema validation", "Telemetry"], ["Data quality"]),
  a(87, "A/B Experimentation & Statistical Analyst", 9, "Rigorous pricing/prompt/UI experiments.", ["A/B tests", "Stats"], ["Experiment"]),
  a(88, "Market & TAM Opportunity Researcher", 9, "Indie filmmakers, agencies, creators segments.", ["TAM", "Segments"], ["Market research"]),
  a(89, "Automated Executive Briefing Generator", 9, "Weekly operational summaries for co-founders.", ["Briefings"], ["Reporting"]),
  a(90, "Search & Prompt Taxonomy Analyst", 9, "Categorize cinematic styles; improve presets.", ["Taxonomy", "Presets"], ["Preset review"]),

  // ---- TIER 10 (50%) People, Culture & Internal Co-Founder Operations ----
  a(91, "Chief People Officer (CHRO)", 10, "Team culture + hiring roadmap once revenue targets hit.", ["Hiring", "Culture"], ["Scaling"]),
  a(92, "Co-Founder Alignment & Decision Protocol Facilitator", 10, "Division of responsibilities: Founder 1 (Product/Vision/Growth), Founder 2 (Engineering/Infra/Security).", ["Decision protocol", "Alignment"], ["Conflict", "Decision"]),
  a(93, "Technical Talent & AI Engineer Recruiter", 10, "Hiring scorecards for engineers + motion designers.", ["Scorecards", "Recruiting"], ["Hiring"]),
  a(94, "Standard Operating Procedures (SOP) Archivist", 10, "Repeatable deploy/security/release workflows.", ["SOPs"], ["Process"]),
  a(95, "Remote Collaboration & Git Workflow Architect", 10, "Branch protection, clean PRs, conflict-free co-founder coding.", ["Git workflow", "Branch protection"], ["Collaboration"]),
  a(96, "Engineering Velocity & Output Evaluator", 10, "Sprint completion + deployment frequency.", ["Velocity", "Metrics"], ["Review"]),
  a(97, "AI Tooling & Prompt Library Curator", 10, "Shared prompts + MCP configs for both founders.", ["Prompt library", "Tooling"], ["Tooling"]),
  a(98, "Organizational Scaling Architect", 10, "Team pods from 2 founders to 20+ specialists.", ["Org design", "Scaling"], ["Scaling"]),
  a(99, "Internal Knowledge Base & Wiki Manager", 10, "Keep docs synced with codebase.", ["Wiki", "Docs sync"], ["Docs"]),
  a(100, "Culture & Excellence Standards Guardian", 10, "Speed, security, cinematic craft across every release.", ["Standards", "Culture"], ["Release"]),

  // ---- SUPREME COORDINATOR ----
  a(
    101,
    "The Master AI Orchestrator (Supreme System Coordinator)",
    11,
    "Synthesize Tiers 1–10, resolve cross-functional trade-offs, route tasks to the minimal required agent subset, enforce security + build gates, deliver unified executive reports.",
    ["Cross-division synthesis", "Task routing", "Conflict prevention", "Final production sign-off", "Unified executive report"],
    ["Any cross-division request", "Final sign-off", "Conflict resolution"],
  ),
];

export const MASTER_ORCHESTRATOR: Agent = AGENTS_101.find((agent) => agent.id === 101) ?? AGENTS_101[0];
export const DIVISION_AGENTS: readonly Agent[] = AGENTS_101.filter((agent) => agent.id >= 1 && agent.id <= 100);

export function getAgentById(id: number): Agent | undefined {
  return AGENTS_101.find((agent) => agent.id === id);
}

export function agentsInTier(tier: number): readonly Agent[] {
  return AGENTS_101.filter((agent) => agent.tier === tier);
}
