import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const failures = [];

function check(condition, label) { if (!condition) failures.push(label); }
function read(rel) { return readFileSync(path.join(root, rel), "utf8"); }
function walk(dir, out = []) {
  let entries = [];
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries) {
    if (name === "node_modules" || name === ".next" || name === "dist" || name === ".venv" || name === ".git") continue;
    const p = path.join(dir, name);
    let st; try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p, out); else if (/\.(tsx?|jsx?|mjs|cjs)$/.test(name)) out.push(p);
  }
  return out;
}

/* Source roster checks: #001-#101 */
const agentsSource = read("lib/agents101.ts");
const ids = [...agentsSource.matchAll(/\ba\(\s*(\d+)\s*,/g)].map((m) => Number(m[1]));
check(ids.length === 101, `source_roster_count_${ids.length}`);
for (let id = 1; id <= 101; id++) check(ids.includes(id), `source_missing_agent_${id}`);
check(new Set(ids).size === ids.length, "source_duplicate_ids");
check(/\ba\(\s*101[\s\S]*The Master AI Orchestrator/.test(agentsSource), "source_missing_master_orchestrator_101");

/* Endpoint + protected contract checks */
check(read("app/api/agents/ops/route.ts").includes("if (!authorized(req)) return unauthorized();"), "endpoint_missing_owner_gate");
check(read("app/api/agents/ops/route.ts").includes('status: 401'), "endpoint_missing_401"); // textual hint only; live checks prove
check(read("app/api/agents/ops/route.ts").includes("Qwen/Qwen2.5-72B-Instruct"), "missing_qwen25_fallback");
check(!read("app/api/agents/ops/route.ts").includes("Qwen/Qwen3-235B-A22B"), "unexpected_qwen3_fallback");
check(read("app/api/agents/ops/route.ts").includes("Gemini 2.5 Flash"), "missing_gemini_fallback");
check(read("app/api/agents/ops/route.ts").includes("systemPrompt"), "missing_system_prompts");

/* Zero public exposure: no links/calls outside private API implementation */
const publicFiles = [
  ...walk(path.join(root, "app")).filter((p) => !p.includes(`${path.sep}app${path.sep}api${path.sep}agents${path.sep}`)),
  ...walk(path.join(root, "components")),
];
for (const file of publicFiles) {
  const text = readFileSync(file, "utf8");
  check(!text.includes("/api/agents/ops"), `public_reference_${path.relative(root, file)}`);
  check(!text.includes("AGENTS_101") || file.includes(`${path.sep}hq${path.sep}`) || file.includes(`${path.sep}app${path.sep}api${path.sep}`), `possible_public_roster_${path.relative(root, file)}`);
}
check(!readFileSync(path.join(root, "app", "page.tsx"), "utf8").includes("/api/agents/ops"), "public_root_reference");
check(!readFileSync(path.join(root, "app", "page.tsx"), "utf8").includes("AGENTS_101"), "public_root_roster");

/* Optional live owner checks against running server; secrets read from env, never printed */
if (process.env.RUN_LIVE_CHECK === "1") {
  const base = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
  const secret = process.env.GHOST_OWNER_PASSCODE || process.env.HQ_PASSCODE || "";
  check(Boolean(secret), "live_owner_secret_missing");

  async function req(options = {}) {
    const res = await fetch(base + "/api/agents/ops", { cache: "no-store", ...options });
    let data = null; try { data = await res.json(); } catch { /* non-json */ }
    return { status: res.status, data };
  }

  try {
    const publicGet = await req();
    check(publicGet.status === 401, `public_get_status_${publicGet.status}`);
    const publicPost = await req({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullSweep: true }) });
    check(publicPost.status === 401, `public_post_status_${publicPost.status}`);

    if (secret) {
      const ownerHeaders = { "x-owner-token": secret };
      const ownerGet = await req({ headers: ownerHeaders });
      check(ownerGet.status === 200, `owner_get_status_${ownerGet.status}`);
      check(ownerGet.data?.ok === true, "owner_get_not_ok");
      check(ownerGet.data?.totalAgents === 101, "owner_totalAgents_not_101");
      check(Array.isArray(ownerGet.data?.agents) && ownerGet.data.agents.length === 101, "owner_agents_not_101");
      const agents = Array.isArray(ownerGet.data?.agents) ? ownerGet.data.agents : [];
      for (let n = 1; n <= 101; n++) {
        const a = agents.find((x) => x.number === n);
        check(Boolean(a), `live_missing_agent_${n}`);
        check(a?.id === `#${String(n).padStart(3, "0")}`, `live_bad_id_${n}`);
        check(typeof a?.systemPrompt === "string" && a.systemPrompt.length > 40, `live_bad_prompt_${n}`);
        check(Array.isArray(a?.fallbackModels) && a.fallbackModels.length === 2, `live_bad_fallback_${n}`);
        check(a?.status === "registered", `live_bad_status_${n}`); // registered, NOT claimed healthy
      }

      const ownerPost = await req({
        method: "POST",
        headers: { ...ownerHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: 1, task: "non-destructive verification" }),
      });
      check(ownerPost.status === 200, `owner_post_status_${ownerPost.status}`);
      check(ownerPost.data?.ok === true, "owner_post_not_ok");
      check(ownerPost.data?.agentId === "#001", "owner_post_bad_agentId");
      check(typeof ownerPost.data?.title === "string" && ownerPost.data.title.length > 0, "owner_post_missing_title");
      check(ownerPost.data?.modelUsed === "Qwen/Qwen2.5-72B-Instruct" || ownerPost.data?.modelUsed === "Gemini 2.5 Flash", "owner_post_bad_modelUsed");
      check(typeof ownerPost.data?.latencyMs === "number" && ownerPost.data.latencyMs >= 0, "owner_post_bad_latencyMs");
      check(typeof ownerPost.data?.result === "string" && ownerPost.data.result.length > 0, "owner_post_missing_result");
      check(ownerPost.data?.noSideEffects === true, "owner_post_not_noSideEffects");
    }
  } catch {
    failures.push("live_check_request_failed"); // no secrets / response bodies printed
  }
} else {
  console.log("LIVE_CHECKS_SKIPPED (set RUN_LIVE_CHECK=1 + BASE_URL + owner secret env)");
}

if (failures.length) {
  console.error(`VERIFICATION FAILED (${failures.length})`);
  for (const f of failures.slice(0, 50)) console.error(`- ${f}`);
  process.exit(1);
}
console.log("SOURCE_PRIVATE_AGENTS_CHECKS_PASSED");
if (process.env.RUN_LIVE_CHECK === "1") console.log("LIVE_OWNER_CHECKS_PASSED (roster/auth shape + single-agent dispatch; no fullSweep or healthyCount claimed)");
