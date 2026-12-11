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

## `POST /api/notify` — Mobile push + WhatsApp owner notifications

Separate backend route; **no frontend files changed**. **Rate-limited** per IP + event, `5` requests/minute per running instance; not global across Vercel instances. **Not owner-only** unless a caller/server proxy adds it; no public fields are required. No secrets printed. `Cache-Control=no-store`. `runtime=nodejs`, `dynamic=force-dynamic`.

### Request
```ts
{
  event: "visitor" | "subscription" | "agent_alert",
  details: Record<string, string>
}
```
- `event` **required**.
- `details` **optional object**, string values only; non-strings ignored; max 25 keys; keys sanitized; keys matching `key|token|secret|password|passcode|credential|auth` are dropped; values sanitized + truncated; `details={}` allowed. No nested objects. No phone number or API key fields are needed.
- invalid JSON → `400 invalid_json`; invalid event → `400 invalid_event`; rate limit → `429 rate_limited`.
- `details` example:
```json
{
  "event": "subscription",
  "details": { "plan": "Ghost Spark", "source": "checkout", "email": "owner@example.com" }
}
```

### Message + responsible agent
```text
BLACK GHOST
Agent #66 HQ Telemetry Aggregator
event=visitor
key=value
...
```
- `visitor` → **Agent #66 HQ Telemetry Aggregator**
- `subscription` → **Agent #79 Webhook Dispatcher**
- `agent_alert` → **Agent #66 HQ Telemetry Aggregator**
- `message` max 3500 chars; ntfy receives plain text; CallMeBot text + Telegram text are escaped/encoded for their transports.
- `app/api/agents/ops` automatically sends `agent_alert` on `503 provider_failure`, with `agentId`, `title`, `reason=provider_failure_503`. No notification on `200`, no `critical` field, no `fullSweep`.
- `/api/agents/ops` `503` returns `notificationMayHaveBeenSent=true`, `noSideEffects=false`, `persistence=false`-style no persistence; `noSideEffects` in `/api/agents/ops` `200` remains true because no extra GHOST side effect is added to a successful model dispatch. **Notification on `503` can be sent if any channel is configured.**

### Provider (CallMeBot Free WhatsApp, verified docs)
```http
GET https://api.callmebot.com/whatsapp.php?phone=<WHATSAPP_PHONE>&text=<URL_ENCODED_TEXT>&apikey=<WHATSAPP_API_KEY>
```
- Server env only: **`WHATSAPP_PHONE`**, **`WHATSAPP_API_KEY`**.
- Never print or commit phone number, `apikey`, token, secret, or passcode.
- `WHATSAPP_PHONE`: your WhatsApp number with country code, as required by CallMeBot; no value included here.
- `WHATSAPP_API_KEY`: key received from CallMeBot activation; no value included here.
- CallMeBot sends only if `WHATSAPP_PHONE` + `WHATSAPP_API_KEY` are both set. CallMeBot Free is personal-use; `https://callmebot.com{phone}` in a mandate is **not** the API URL. CallMeBot itself has a bot number that must be added + activation message `I allow callmebot to send me messages`; bot number/current availability must be checked on CallMeBot. No activation verified here.

### Free mobile push: ntfy.sh
- `POST https://ntfy.sh/<NTFY_TOPIC>`; server env only **`NTFY_TOPIC`**; no paid key. Topic name only; no `https://` in `NTFY_TOPIC`. No secret/value printed.
- Headers `Title`, `Priority=high` for `agent_alert`, `Priority=default` otherwise; `Content-Type=text/plain`.
- `sent=true` means at least one configured provider returned HTTP 2xx. No provider read/delivery receipt.
- `502` `{ ok:false, error:"<provider>_..." }` only when no provider succeeded **and** a configured provider failed; provider body not returned. A failed optional provider doesn’t fail `POST` if another provider succeeds.
- Skipped per provider `no_whatsapp_configured`, `no_ntfy_topic`, `no_telegram_token`, `no_telegram_chat_id`. If none configured:
```json
{ "ok": true, "skipped": "no_notification_channels_configured" }
```

### Optional Telegram
- **`TELEGRAM_BOT_TOKEN`** required; **`TELEGRAM_CHAT_ID`** also required for sending. No value printed.
- `POST https://api.telegram.org/bot<token>/sendMessage`; JSON `{ chat_id, text, disable_notification }`; `agent_alert` `disable_notification=false`, others `true`. No secret in client; no secret in returned output.

### Combined response
```json
{ "ok": true, "sent": true }
```
or
```json
{ "ok": true, "skipped": "no_notification_channels_configured" }
```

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

## Not implemented / not claimed

- `/api/hq-unlock` exists; end-to-end `RUN_LIVE_CHECK` uses `x-owner-token`, not a live `/api/hq-unlock` session check.
- **Single-agent Qwen→Gemini dispatch implemented**; actual success needs `HF_TOKEN` or `GEMINI_API_KEY`, working provider/model/network; no live call verified in source build.
- No `fullSweep`, no `Qwen3`, no 24/7 full sweep; `sentinel-24-7` not wired to `/api/agents/ops`; no auto-remediation; `autoFixesApplied=0`.
- No persistence/queue; `lastSweepTimestamp=null`; `activeCount` is registered count; no persistent `POST` log.
- `HF_TOKEN` / `GEMINI_API_KEY` presence doesn’t prove provider health.
- **WhatsApp `503` provider-failure hook implemented**; `WHATSAPP_PHONE` / `WHATSAPP_API_KEY` not verified; CallMeBot activation not completed. No `critical`-task classification, no `subscription` / `visitor` automatic emission from this backend route; those events are available for `POST /api/notify`. No public exposure; no frontend edits.
