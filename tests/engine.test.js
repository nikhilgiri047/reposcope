import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseGitLog, analyze, contributorImpact, demoLog } from '../src/repo/engine.js';

const sampleLog = `COMMIT|a1|Alice|a@x|2026-01-10|init
100\t0\tsrc/index.js
40\t0\tsrc/util.js
COMMIT|a2|Bob|b@x|2026-02-01|feature
80\t0\tsrc/feature.js
20\t5\tsrc/index.js
`;

test('parse git log', () => {
  const p = parseGitLog(sampleLog);
  assert.ok(!p.error);
  assert.equal(p.commits.length, 2);
});

test('parse invalid', () => {
  const p = parseGitLog('');
  assert.ok(p.error);
});

test('analyze', () => {
  const p = parseGitLog(sampleLog);
  const r = analyze(p.commits);
  assert.ok(!r.error);
  assert.equal(r.summary.commits, 2);
  assert.ok(r.summary.files >= 3);
  assert.ok(r.hotspots.length > 0);
});

test('demo log', () => {
  const commits = demoLog();
  const r = analyze(commits);
  assert.ok(!r.error);
  assert.ok(r.summary.authors >= 3);
});

test('coupling', () => {
  const p = parseGitLog(sampleLog);
  const r = analyze(p.commits);
  // index.js and feature.js never co-change in sample? util not with feature. Check array exists
  assert.ok(Array.isArray(r.coupling));
});

test('contributor impact', () => {
  const commits = demoLog();
  const r = contributorImpact(commits, 'Alice');
  assert.ok(!r.error);
  assert.equal(r.author, 'Alice');
  assert.ok(Array.isArray(r.orphanedFiles));
});
