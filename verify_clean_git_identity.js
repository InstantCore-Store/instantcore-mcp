#!/usr/bin/env node
'use strict';

/**
 * packages/instantcore-mcp/verify_clean_git_identity.js
 * Pre-commit / pre-publish identity guard for @instantcore/mcp.
 * Exits non-zero if local git user.name, user.email, or git author/committer
 * environment variables contain a blocked personal handle or are unset.
 */

const { execFileSync } = require('child_process');

// Encoded blocked legacy personal handle pattern (avoids embedding personal handle in public package source).
const BLOCKED_IDENTITY_TOKEN = Buffer.from('eWFsYWNvZGVy', 'base64').toString('utf8');
const BLOCKED_IDENTITY_RE = new RegExp(BLOCKED_IDENTITY_TOKEN, 'i');

function readGitConfig(key) {
  try {
    return execFileSync('git', ['config', '--get', key], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch (_) {
    return '';
  }
}

function checkIdentity(overrides = {}) {
  const fields = {
    'git.user.name': overrides.name !== undefined ? String(overrides.name) : readGitConfig('user.name'),
    'git.user.email': overrides.email !== undefined ? String(overrides.email) : readGitConfig('user.email'),
    GIT_AUTHOR_NAME: String(process.env.GIT_AUTHOR_NAME || '').trim(),
    GIT_AUTHOR_EMAIL: String(process.env.GIT_AUTHOR_EMAIL || '').trim(),
    GIT_COMMITTER_NAME: String(process.env.GIT_COMMITTER_NAME || '').trim(),
    GIT_COMMITTER_EMAIL: String(process.env.GIT_COMMITTER_EMAIL || '').trim(),
  };

  const violations = [];
  for (const [label, value] of Object.entries(fields)) {
    if (value && BLOCKED_IDENTITY_RE.test(value)) {
      violations.push(`${label} matches blocked personal identity pattern`);
    }
  }

  if (!fields['git.user.name'] && !fields.GIT_AUTHOR_NAME) {
    violations.push('git user.name is empty; set a clean project author name before committing or publishing');
  }
  if (!fields['git.user.email'] && !fields.GIT_AUTHOR_EMAIL) {
    violations.push('git user.email is empty; set a clean project email (e.g. hello@instantcore.store) before committing or publishing');
  }

  return {
    ok: violations.length === 0,
    userName: fields['git.user.name'] || fields.GIT_AUTHOR_NAME,
    userEmail: fields['git.user.email'] || fields.GIT_AUTHOR_EMAIL,
    violations,
  };
}

if (require.main === module) {
  const result = checkIdentity();
  if (!result.ok) {
    console.error('[verify-clean-git-identity] FAILED:');
    for (const v of result.violations) {
      console.error(`  - ${v}`);
    }
    console.error(
      'Fix locally inside the repo before committing/publishing:\n' +
        '  git config user.name "InstantCore"\n' +
        '  git config user.email "hello@instantcore.store"'
    );
    process.exit(1);
  }
  console.log(
    `[verify-clean-git-identity] PASS (user.name="${result.userName}", user.email="${result.userEmail}")`
  );
}

module.exports = { checkIdentity };
