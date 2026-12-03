'use strict';

const assert = require('node:assert');
const S = require('./security.js');

// minimum length 4
assert.equal(S.isValidPassword(''), false);
assert.equal(S.isValidPassword('a'), false);
assert.equal(S.isValidPassword('abc'), false);
assert.equal(S.isValidPassword('abcd'), true);
assert.equal(S.isValidPassword(null), false);
assert.equal(S.isValidPassword(1234), false);

// any letters/numbers/symbols incl. spaces, Arabic, < > : (no sanitize corruption)
assert.equal(S.isValidPassword('any symbols <>:!@#$ كلمة'), true);
assert.equal(S.isValidPassword('javascript:x'), true);

// exact matching
assert.equal(S.passwordsMatch('x', 'x'), true);
assert.equal(S.passwordsMatch('x', 'y'), false);
assert.equal(S.passwordsMatch('a', 'a '), false);
assert.equal(S.passwordsMatch('a', 'A'), false);

// v2 readiness
assert.equal(S.isSecurityV2Ready(true), true);
assert.equal(S.isSecurityV2Ready('1'), true);
assert.equal(S.isSecurityV2Ready('true'), true);
assert.equal(S.isSecurityV2Ready(false), false);
assert.equal(S.isSecurityV2Ready(undefined), false);

// legacy lock keys include hardcoded + stored password + ready flag
assert.ok(S.LEGACY_LOCK_KEYS.includes('bg_custom_passcode'));
assert.ok(S.LEGACY_LOCK_KEYS.includes('bg_security_v2_ready'));
assert.ok(S.LEGACY_LOCK_KEYS.includes('PASSCODE'));

assert.equal(S.MIN_PASSCODE_LEN, 4);

console.log('security tests passed');
