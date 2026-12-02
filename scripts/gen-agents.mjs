import { writeFileSync } from "node:fs";
import { AGENTS_101, TIERS } from "../lib/agents101.ts";

const header = `# BLACK GHOST — AGENTS.md
## 10-Tier 101-Agent Enterprise Constitution

Permanent operating constitution for all AI agents and both human co-founders.
Canonical machine-readable source: \`lib/agents101.ts\`. This file is generated.

> Live BLACK GHOST: https://black-ghost.vercel.app · GitHub: MUSTARDZ06/black-ghost-site

---

## 1.1 Repository Governance & Engineering Standards

**Stack:** Next.js 16.4 (Turbopack) · React 19 · TypeScript **strict** · Tailwind CSS v4 · shadcn/ui · \`AppProvider\` + \`lib/db\` persistence · Vercel Production CI/CD · GitHub (\`MUSTARDZ06/black-ghost-site\`).

**Architecture lock:** keep root \`app/\` (NOT \`src/app\`) · keep \`lib/db\` + \`AppProvider\` · keep credit economy **100 initial, image=5, video=40, edit=15** · keep \`/billing\` (+ \`#pricing\`) · Dark Cinema \`#050505\` / \`#0A0A0A\` / \`#FFFFFF\`, 1px \`rgba(255,255,255,0.12)\`, \`GhostButton\` prismatic hover, Cinzel + Plus Jakarta Sans · existing routes unbroken.

**Mandatory Quality Gates:** zero \`any\` · strict XSS sanitization (\`lib/sanitize.ts\`) on all user text · mobile-first responsive · \`noindex\` on internal routes (\`/hq\`) · **\`npm run build\` exits 0** before any commit/deploy · security headers (\`X-Frame-Options: DENY\`, \`X-Content-Type-Options: nosniff\`, \`Referrer-Policy\`, \`Permissions-Policy\`) · \`app/error.tsx\` boundary · no secrets in client bundles/Git · safe JSON hydration.

**Naming:** components PascalCase · routes kebab-case · libs camelCase · files match exports. **Git commits:** \`feat:\` / \`fix:\` / \`sec:\` / \`perf:\`. **Build verification gate** before Git sync + Vercel release.

### Standardized 6-Stage Execution Lifecycle
1. **Strategic & Financial Triage** → 2. **UI/UX & Copy Architecture** → 3. **Modular TypeScript Implementation** → 4. **White-Hat AppSec & XSS/CSP Audit** → 5. **Build & Automated Verification (\`npm run build\`, 0 errors)** → 6. **Git Sync & Vercel Production Release**.

### Git / Deploy
\`git add .\` → \`git commit -m "feat|fix|sec|perf: ..."\` → \`git push origin main\` → \`npx vercel@latest deploy --prod --yes\`. Secrets never committed. **No push without explicit approval.**

---

## 1.2 The Complete 10-Tier 101-Agent Organizational Matrix

10 prioritized tiers × 10 agents (#01–#100) + **Agent #101 Master AI Orchestrator**. Each agent: ID, Title, Core Mandate, Key Deliverables, Trigger Conditions.

`;

let body = "";
for (const tier of TIERS) {
  const roster = AGENTS_101.filter((a) => a.tier === tier.tier);
  body += `\n### TIER ${tier.tier} (Priority ${tier.priority}% — ${tier.name}) · Agents ${tier.range}\n\n`;
  for (const agent of roster) {
    body += `#### Agent #${String(agent.id).padStart(3, "0")} — ${agent.title}\n`;
    body += `- **Core Mandate:** ${agent.mandate}\n`;
    body += `- **Key Deliverables:** ${agent.deliverables.join("; ")}\n`;
    body += `- **Trigger Conditions:** ${agent.triggers.join("; ")}\n\n`;
  }
}

const orchestrator = AGENTS_101.find((a) => a.id === 101);
let supreme = "";
if (orchestrator) {
  supreme = `\n### SUPREME COORDINATOR · Agent #101\n\n#### Agent #101 — ${orchestrator.title}\n`;
  supreme += `- **Core Mandate:** ${orchestrator.mandate}\n`;
  supreme += `- **Key Deliverables:** ${orchestrator.deliverables.join("; ")}\n`;
  supreme += `- **Trigger Conditions:** ${orchestrator.triggers.join("; ")}\n`;
}

const out = header + body + supreme + "\n";
writeFileSync(new URL("../AGENTS.md", import.meta.url), out, "utf8");
console.log("Wrote AGENTS.md, agents:", AGENTS_101.length);
