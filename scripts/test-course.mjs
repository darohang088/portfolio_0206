import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const dir = mkdtempSync(join(tmpdir(), 'portfolio-course-'));
try {
  execFileSync('node_modules/.bin/tsc', ['worker/course.ts', '--outDir', dir, '--strict', '--target', 'ES2022', '--module', 'commonjs', '--lib', 'ES2022,DOM', '--skipLibCheck']);
  const require = createRequire(import.meta.url);
  const { handleCourseStatus } = require(join(dir, 'course.js'));
  const req = new Request('https://example.com/api/course/status');
  const env = { COURSE_TELEGRAM_BOT_TOKEN: 'test-secret', COURSE_TELEGRAM_CHAT_ID: '-123', COURSE_NON_STUDENT_MEMBERS: '2' };
  const count = n => async (_url, options) => {
    assert.equal(JSON.parse(options.body).chat_id, '-123');
    return Response.json({ ok: true, result: n });
  };
  assert.deepEqual(await (await handleCourseStatus(req, {})).json(), { ok: true, configured: false });
  let res = await handleCourseStatus(req, env, count(21));
  assert.deepEqual(await res.json(), { ok: true, configured: true, capacity: 20, enrolled: 19, remaining: 1, full: false });
  res = await handleCourseStatus(req, env, count(22));
  assert.equal((await res.json()).full, true);
  res = await handleCourseStatus(req, env, count(25));
  assert.equal((await res.json()).remaining, 0);
  assert.equal((await handleCourseStatus(req, { ...env, COURSE_NON_STUDENT_MEMBERS: undefined }, count(22))).status, 503);
  assert.equal((await handleCourseStatus(req, { ...env, COURSE_NON_STUDENT_MEMBERS: '-1' }, count(22))).status, 503);
  assert.equal((await handleCourseStatus(req, { ...env, COURSE_TELEGRAM_CHAT_ID: undefined }, count(22))).status, 503);
  assert.equal((await handleCourseStatus(req, env, count(1))).status, 503);
  assert.equal((await handleCourseStatus(req, env, count('22'))).status, 503);
  res = await handleCourseStatus(req, env, async () => { throw Error('test-secret'); });
  assert.equal(res.status, 503);
  assert.ok(!(await res.text()).includes('test-secret'));
  assert.equal((await handleCourseStatus(req, env, async () => Response.json({ ok: false }, { status: 401 }))).status, 503);
  assert.equal((await handleCourseStatus(new Request(req.url, { method: 'POST' }), env)).status, 405);
  console.log('Course checks passed: capacity, exclusions, over-capacity, setup states, upstream errors and secret protection.');
} finally { rmSync(dir, { recursive: true, force: true }); }
