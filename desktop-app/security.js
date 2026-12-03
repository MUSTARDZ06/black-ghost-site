'use strict';

// Pure, testable password/security helpers (browser global `BGSec` + Node `module.exports`).
(function (root) {
  var MIN_PASSCODE_LEN = 4;

  // Old lock keys from pre-v2 builds; ignored/cleared when `bg_security_v2_ready` is not set.
  var LEGACY_LOCK_KEYS = [
    'PASSCODE',
    'bg_passcode',
    'bg_lock_passcode',
    'bg_founder_passcode',
    'bg_custom_passcode',
    'bg_security_v2_ready',
  ];

  function isValidPassword(p) {
    return typeof p === 'string' && p.length >= MIN_PASSCODE_LEN;
  }

  function passwordsMatch(a, b) {
    return a === b;
  }

  function isSecurityV2Ready(v) {
    return v === true || v === 1 || v === '1' || v === 'true';
  }

  var api = {
    MIN_PASSCODE_LEN: MIN_PASSCODE_LEN,
    LEGACY_LOCK_KEYS: LEGACY_LOCK_KEYS,
    isValidPassword: isValidPassword,
    passwordsMatch: passwordsMatch,
    isSecurityV2Ready: isSecurityV2Ready,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BGSec = api;
})(typeof window !== 'undefined' ? window : globalThis);
