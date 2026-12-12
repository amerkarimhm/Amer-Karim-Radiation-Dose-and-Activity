import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const D = require('../lib.js');
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('the activity from the number of nuclei and the half-life', () => {
  const r = D.activity(1e15, 5730 * 3.156e7);
  near(r.activityBq, 3832.956, 1e-6);
  near(r.kBq, 3.832956, 1e-6);
  near(r.lambda, Math.LN2 / (5730 * 3.156e7));
});

test('a shorter half-life means a more active sample', () => {
  const short = D.activity(1e15, 1e6);
  const long = D.activity(1e15, 1e9);
  assert.ok(short.activityBq > long.activityBq);
  near(short.activityBq / long.activityBq, 1000);
});

test('half the activity is left after one half-life', () => {
  const r = D.afterTime(1000, 5730, 5730);
  near(r.activityBq, 500);
  near(r.fractionLeft, 0.5);
  near(r.halfLives, 1);
});

test('a quarter is left after two half-lives and nothing at zero time is lost', () => {
  near(D.afterTime(1000, 5730, 11460).activityBq, 250);
  near(D.afterTime(1000, 5730, 0).activityBq, 1000);
});

test('the absorbed dose in gray and the equivalent dose in sievert', () => {
  const r = D.dose(0.002, 0.5, 20);
  near(r.gray, 0.004);
  near(r.sievert, 0.08);
  near(r.milligray, 4);
  near(r.millisievert, 80);
});

test('a quality factor of one gives the same number in gray and sievert', () => {
  const r = D.dose(0.01, 2);
  near(r.gray, 0.005);
  near(r.sievert, r.gray);
  near(r.qualityFactor, 1);
});

test('the same energy in a smaller mass is a bigger dose', () => {
  assert.ok(D.dose(0.01, 0.1).gray > D.dose(0.01, 1).gray);
});

test('the energy carried by a number of decays', () => {
  const r = D.energyFromDecays(1e10, 1.33);
  near(r.MeV, 1.33e10);
  near(r.joules, 1.33e10 * 1e6 * 1.602176634e-19);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => D.activity(0, 100), /عدد الأنوية لازم يكون أكبر من صفر/);
  assert.throws(() => D.activity(1e15, 0), /عمر النصف لازم يكون أكبر من صفر/);
  assert.throws(() => D.afterTime(1000, 5730, -1), /الزمن لازم يكون موجب أو صفر/);
  assert.throws(() => D.dose(0, 1), /الطاقة الممتصة لازم يكون أكبر من صفر/);
  assert.throws(() => D.dose(1, 0), /الكتلة لازم يكون أكبر من صفر/);
  assert.throws(() => D.dose(1, 1, 0.5), /معامل الجودة لازم يكون واحد على الأقل/);
  assert.throws(() => D.energyFromDecays(0, 1), /عدد التحللات لازم يكون أكبر من صفر/);
  assert.throws(() => D.activity('1e15', 100), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Dose.activity, 'function');
  near(sandbox.Dose.afterTime(1000, 5730, 5730).activityBq, 500);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not work the dose out itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Dose\.activity/);
  assert.match(page, /Dose\.afterTime/);
  assert.match(page, /Dose\.dose/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /Math\.LN2|Math\.log\(2\)/);
});
