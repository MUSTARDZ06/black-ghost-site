---
name: perplexity-research
description: Use when you need free multi-source deep research, web search, URL reading, citations, source triangulation, or a research brief without paid APIs. Uses fetch MCP and public Jina endpoints; no API key.
---

# Perplexity-style Deep Research (free)

## Core principle
Research like a careful scientist: **no source, no claim; no checked claim, say unknown**. Produce citation-backed, calibrated answers; never invent citations; no paid API key.

## When to use
- Deep research, competitive analysis, latest facts, docs, pricing, regulations, product details.
- Need multiple independent sources, citations, source reading, contradiction checks, confidence labels.
- Need read a URL, web page, PDF-as-web text, or search the web for free.

## Required tools
Use the **fetch MCP** first; don't claim a paid `perplexity` MCP. No `PERPLEXITY_API_KEY`, no paid search, no hidden keys.

Free public Jina endpoints (may have rate limits; verify content; no key assumed):
- **Web search:** `https://s.jina.ai/<URL-encoded-query>` or `https://jina.ai` search if available; fetch the results page/API output.
- **Read URL:** `https://r.jina.ai/<original-URL>`; fetch converted markdown/text.
- **Base:** `https://jina.ai`.

If `fetch` is unavailable, say so; use user-pasted sources or installed web tools only; don't pretend retrieval happened. If Jina returns error/rate-limit, report it; try direct source fetch; mark unchecked. If no source, say `unknown / not checked`.

## Workflow
1. **Question.** Restate topic, date, scope, audience. For current facts use today's date; don't rely on memory.
2. **Plan queries.** 3-7 targeted queries; include official/primary sources, docs, reputable secondary, counterarguments.
3. **Search.** `fetch` `https://s.jina.ai/<query>` or `https://jina.ai`; collect URLs + snippets; dedupe.
4. **Read sources.** `fetch` `https://r.jina.ai/<url>` or original; inspect author/date/version; don't cite snippets only.
5. **Triangulate.** Prefer primary/official > docs > reputable analysis. Require 2+ independent sources for important claims or mark single-source. Separate fact / inference / opinion.
6. **Contradictions.** Explicitly note disagreements, outdated versions, vendor bias; don't silently pick.
7. **Citations.** Inline `[1]`, `[2]`; end `Sources` with title, URL, date checked; no made-up links; quote sparingly; no secrets.
8. **Answer.** Concise executive summary first; then evidence; `Confidence` + `Not checked`. Calm plain English.

## Output contract
```
## Answer
...
## Evidence
- Claim ... [1]
## Sources
[1] Title — URL — date checked
## Confidence
high/medium/low + why
## Not checked
...
```

## Common mistakes
- Calling it Perplexity without a paid Perplexity API; it's a **free Perplexity-style** workflow.
- Treating Jina snippets as full source reading.
- Citing unread URLs; stale dates; no source list; confident guesses.
- Using `https://jina.ai` as if it always reads arbitrary URLs; use `https://r.jina.ai/<url>`.
- Printing API keys; no key needed or printed.
