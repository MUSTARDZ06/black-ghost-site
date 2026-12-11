# Private HQ 101-Agent Ops Contract

**Audience:** Founder + Founder 2 inside password-protected `/hq`. **Not public.** No customer links, no public roster, no secrets.

## Endpoint

`GET /api/agents/ops`
`POST /api/agents/ops`

- `runtime=nodejs`, `dynamic=force-dynamic`, `Cache-Control=no-store`.
- Unauthenticated requests → **`401 { "ok": false, "error": "unauthorized" }`**.
- Missing server owner secret → also `401`; no default-open.

## Authentication (owner only)

Set server env `HQ_PASSCODE`, `GHOST_OWNER_PASSCODE`, or `GHOST_CALL_SECRET`. **Never** put it in client JS, `NEXT_PUBLIC_*`, localStorage, screenshots, logs, or repo.

Send one:

```http
x-owner-token: <GHOST_OWNER_PASSCODE>
```

or:

```http
Authorization: Bearer <GHOST_OWNER_PASSCODE>
```

or an already valid HttpOnly session cookie:

```http
Cookie: bg_founders_unlocked_server=<signed-session>
```

Cookie format verified by this route: hex HMAC-SHA256 key = server owner passcode, HMAC message = `black-ghost-hq-session-v1`, matching `hqSessionToken(secret)`. `/api/hq-unlock` `POST { passcode }` issues this HttpOnly `sameSite=lax`, secure-in-production cookie, `path=/`, `maxAge=43200`; `DELETE /api/hq-unlock` clears it. **Session expiry relies on cookie `maxAge`; server token itself has no embedded expiry.** `x-owner-token` / `Authorization` are available.

## GET response

```ts
{
  ok: boolean
  totalAgents: 101
  activeCount: number             // currently counts registered, not externally verified healthy
  lastSweepTimestamp: null        // no persistence/sweep claimed
  autoFixesApplied: 0             // no remediation claimed
  providerHealth: {
    hfTokenConfigured: boolean    // configuration presence only, not live provider health
    geminiKeyConfigured: boolean  // configuration presence only, not live provider health
    verifiedLive: false
  }
  rosterErrors: string[]
  agents: Array<{
    id: string                    // "#001"..."#101"
    number: number                // 1...101
    title: string
    tier: number
    tierName: string
    role: string
    systemPrompt: string
    fallbackModels: [
      "Qwen/Qwen2.5-72B-Instruct",
      "Gemini 2.5 Flash"
    ]
    status: "registered"
    lastRunAt: null
    lastResult: null
  }>
  limits: { dispatchExecutorConfigured: true; dispatchScope: "single_agent_qwen_gemini"; fullSweepConfigured: false; persistenceConfigured: false; noSideEffects: true }
}
```

Roster source: `lib/agents101.ts`, canonical `AGENTS_101`. Every agent `#001`–`#101` gets private `role`, `systemPrompt`, and 3-tier fallback list. **Registered ≠ healthy**; no real-time per-agent execution is claimed.

## POST request

```json
{ "agentId": 1, "task": "read-only audit request" }
```

- `agentId`: integer `1`–`101`; **required**.
- `agentId=1` selects `#001`; `#101` uses `agentId=101`. `"#001"` string is not accepted.
- `fullSweep=true`: **rejected `400 fullSweep_not_supported`.**
- `task`: required string, truncated to 1000 chars.

**Success `200`:**
```ts
{ ok: true; agentId: "#001"; title: string; modelUsed: "Qwen/Qwen2.5-72B-Instruct" | "Gemini 2.5 Flash"; latencyMs: number; result: string; noSideEffects: true; persistence: false }
```
**Provider failure `503`:** no `HF_TOKEN` / `GEMINI_API_KEY`, provider rejects, timeout, or empty output; `error:"no_provider_configured_or_calls_failed"`; no secret details. **`400`** invalid JSON/agent/task; `fullSweep=true` unsupported; `401` without owner.

The agent’s `systemPrompt` + operational mandate + `task` are sent to **Qwen/Qwen2.5-72B-Instruct** first, then **Gemini 2.5 Flash**. HF token + Gemini key stay server-side; no secrets printed. `noSideEffects=true` means no repo/site mutation, persistence, queue, auto-fix, or side effects **by GHOST**; it does not claim the model call itself is free of provider-side processing. No `Qwen3`, no `fullSweep`, no autoFix, no 24/7, no per-agent persistence.

## Fetch from protected `/hq` (client-side fetch, secret NOT in browser)

```ts
const res = await fetch("/api/ghost-call", { cache: "no-store" }); // example only; not used
```

Correct protected `/hq` fetch for this contract:

```ts
const res = await fetch("/api/agents/ops", { cache: "no-store" });
if (res.status === 401) { /* show owner lock; do not retry spam */ }
if (!res.ok) { /* show honest server error */ }
const data = await res.json();
```

Because this app’s `/hq` currently uses client `sessionStorage`, **do not** put `GHOST_OWNER_PASSCODE` in browser. A server-side protected proxy, server action, or valid HttpOnly `bg_founders_unlocked_server`, or an owner-provided backend session is needed. **No frontend was changed.**

## Verification

```powershell
npm run typecheck
npm run build

# Requires running server + server owner secret in environment; nothing printed
$env:BASE_URL = "http://localhost:3000"
$env:GHOST_OWNER_PASSCODE = "<already-set-server-secret>"
node scripts/verify-private-agents.mjs
```

Verifier checks source roster `#001`–`#101`, no public references, unauth `401`, owner `GET` `200`, `totalAgents=101`, `agents.length=101`, complete IDs, valid prompts/fallbacks, and real single-agent `POST` `200`, `agentId`, `title`, `modelUsed`, `latencyMs`, `result`, `noSideEffects`. Requires provider key + live provider in `RUN_LIVE_CHECK=1`. No `fullSweep`, no `Qwen3`, no “101 remote healthy.” Secrets are read from env, never printed.

## Public exposure

No links in `components/**` or public `app/page.tsx`. No `GET`/`POST` public mode. No `noindex` change needed; API auth is server-side. No secrets in repo/client. `/api/ghost-call` does not return this roster.

## Not implemented

- `/api/hq-unlock` exists; cookie issuance shown. End-to-end cookie check optional live mode uses `x-owner-token`, not `/api/hq-unlock`.
- **Single-agent Qwen→Gemini dispatch implemented**; actual success requires `HF_TOKEN` or `GEMINI_API_KEY`, working provider/model, network; no live call verified in source build.
- No 24/7 full sweep; `sentinel-24-7` not wired to owner `/api/agents/ops`; no auto-remediation; `autoFixesApplied=0`.
- No persistence; `lastSweepTimestamp=null`; `activeCount` is registered count.
- No actual `Qwen` / `Gemini` per-agent calls; fallback list only. `HF_TOKEN` presence doesn’t prove provider health. Model labels match existing `app/api/ghost-call`, not verified live per-agent.
- No public exposure; no frontend edits.
