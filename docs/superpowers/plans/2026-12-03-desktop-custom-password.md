# Desktop Custom Password Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hardcoded desktop `PASSCODE` with a first-launch, user-chosen custom password (no hardcoded fallback), add show/hide + reset + change-password, rebuild `BLACK GHOST HQ.exe`, and push after green `npm run build`.

**Architecture:** Vanilla Electron renderer + `localStorage`. Pure password helpers live in `desktop-app/security.js` (browser + Node testable). Password is stored raw in `bg_custom_passcode` (offline `localStorage`, NOT encrypted); matching is exact, no `sanitize`. `bg_security_v2_ready` gates migration; legacy lock keys are cleared when not ready. No Face ID / Sound ID (not in approved scope; not verifiable here).

**Tech Stack:** Electron 45, plain JS (no bundler, no TS), electron-builder portable.

**Spec:** user mandate "custom password only + build + push"; approved subset.

## Global Constraints

- No hardcoded `BG-2026-VIP`; no hardcoded `PASSCODE`; no hardcoded new password in `desktop-app`.
- `bg_custom_passcode` in `localStorage`; `bg_founder_username`; `bg_security_v2_ready`.
- Minimum password length 4; any letters/numbers/symbols; confirmation; Show/Hide eye.
- Clear/ignore old legacy lock keys if `bg_security_v2_ready` not set.
- First-time success unlocks + greeting `يلا يا بطل [User Name]، إحنا ورانا شغل طويل!`.
- `Ctrl+L` lock; `Reset Setup`; Settings `Security Settings (Change Password)`.
- Password input has NO placeholder.
- `npm run dist` in `desktop-app` outputs `dist/BLACK GHOST HQ.exe` (`artifactName`).
- `npm run build` exit 0 before commit/push (AGENTS.md); no push without explicit approval (given); no secrets committed; don't commit `dist/`.
- `app/hq/page.tsx` change from earlier explicit request is separate and unchanged by this plan.

## Review Focus

1. Empty/short (<4) password submitted → rejected, no save.
2. Password confirmation mismatch → rejected.
3. Legacy hardcoded `BG-2026-VIP` in old `localStorage` while `bg_security_v2_ready` unset → ignored/cleared, forced setup.
4. Password containing `<`, `>`, `:`, spaces, symbols, Arabic → stored raw, exact match on unlock (no `sanitize` corruption).
5. Change-password with wrong current password → rejected, old password still works.

## Files

- Create `desktop-app/security.js`; Create `desktop-app/security.test.js`.
- Modify `desktop-app/index.html`, `desktop-app/styles.css`, `desktop-app/renderer.js`, `desktop-app/package.json`.
- `desktop-app/main.js` — no change required (Ctrl+L already wired); verify only.

---

### Task 1: Pure security helpers + test

**Files:** Create `desktop-app/security.js`, `desktop-app/security.test.js`

**Interfaces:**
- Produces `isValidPassword(p)`, `passwordsMatch(a,b)`, `isSecurityV2Ready(v)`, `LEGACY_LOCK_KEYS`, `MIN_PASSCODE_LEN`.

- [ ] **Step 1: Write failing test** `node security.test.js` → FAIL (module missing).
- [ ] **Step 2: Implement** minimal pure helpers; UMD `module.exports` + `window.BGSec`.
- [ ] **Step 3: Run** `node security.test.js` → PASS.
- [ ] **Step 4: Commit** later with feature.

### Task 2: First-launch setup + lock UI

**Files:** Modify `desktop-app/index.html`, `desktop-app/styles.css`

- [ ] Replace `#onboarding` with First-Time Setup: name, password+eye, confirm+eye, `Save & Enter Workspace`, `#onboard-err`. Keep `#onboard-name`, `#onboarding`, `#onboard-start`.
- [ ] `#lock`: wrap `#lock-pass` (no placeholder) + `#lock-pass-eye`, `#reset-setup`. Keep `#lock-unlock`, `#founder-switch`, `#lock-err`.
- [ ] Add `.pw`, `.eye` styles.
- [ ] **Verify:** static read; `npm run dist` later.

### Task 3: Renderer wiring

**Files:** Modify `desktop-app/renderer.js`

- [ ] Remove `const PASSCODE`; add `K.customPasscode`, `K.securityV2Ready`, `MIN_PASSCODE_LEN`; `getPasscode`, `isSetup`, `hasSecurityV2`.
- [ ] `clearLegacyLockKeys()`; migration in `init`.
- [ ] `onboardingSetup()`; `tryUnlock()` exact match; `resetSetup()`.
- [ ] `lockApp` clears `#lock-pass`.
- [ ] `settingsView` `securityView` block; bind `sec-save`.
- [ ] Remove hardcoded password strings in `security` + `settings`.
- [ ] `unlockApp()` after first-time setup; greeting retained.
- [ ] **Verify:** `node security.test.js`; `npm run dist`.

### Task 4: package.json

**Files:** Modify `desktop-app/package.json`

- [ ] Add `security.js` to `build.files`; add `"test": "node security.test.js"`.
- [ ] **Verify:** `npm test` in `desktop-app`.

### Task 5: Rebuild + verify + push

- [ ] `npm run dist` in `desktop-app`; confirm `dist/BLACK GHOST HQ.exe` updated.
- [ ] `npm run build` at repo root → exit 0.
- [ ] `git status`; no `dist`, no secrets.
- [ ] commit `feat: ...`; `git push origin main`.
- [ ] **Verify:** output evidence.

## Self-Review

- Spec coverage: custom password, min4, any symbols, confirm, eye, `bg_custom_passcode`, `bg_security_v2_ready`, legacy clear, `bg_founder_username`, greeting, Ctrl+L, reset, settings change-password, rebuild, push → mapped. Face ID/Sound ID intentionally excluded (not approved; not verifiable).
- Review Focus 1-5 → tests in Task 1 + manual note; can't test Electron UI here.
- Proportion: plan shorter than implementation.
- Honesty: `localStorage` plaintext stated; no claim real biometric; can't verify UI in this env.
