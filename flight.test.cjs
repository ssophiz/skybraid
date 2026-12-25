'use strict';
// Run from any directory with: node path/to/flight.test.cjs
// Load the shipped Kotlin/JS output in isolation. No DOM or test-only game hooks.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = path.join(__dirname, 'js', 'flight.js');
const sandbox = vm.createContext(Object.create(null));
new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file }).runInContext(sandbox);
const f = sandbox.flight;
const N = 20, END = 3600;
const due = Array.from({length: N}, (_, i) =>
  252 + 204 * Math.min(i, 6) + 169 * Math.max(0, Math.min(i - 6, 7)) + 142 * Math.max(0, i - 13));
const gates = () => due.map((_, i) => f.target(i));
const results = () => due.map((_, i) => f.result(i));
const read = () => [f.elapsed(), f.count(), f.points(), f.linked(), f.perfect(),
  f.flashes(), f.streak(), f.longest(), f.position(0), f.position(1), f.velocity(0),
  f.velocity(1), results()];
function boot(seed, solo) {
  f.start(seed, solo);
  assert.equal(f.size(), N);
  assert.equal(f.duration(), END);
  assert.deepEqual(read(), [...Array(12).fill(0), Array(N).fill(-1)]);
  assert.deepEqual(due.map((_, i) => f.timeAt(i)), due);
  const course = gates();
  assert.deepEqual(course.slice(0, 4), [3, 0, 1, 2]);
  for (let i = 0; i < N; i += 4) {
    assert.deepEqual(course.slice(i, i + 4).sort(), [0, 1, 2, 3]);
    if (i) assert.notEqual(course[i - 1], course[i]);
  }
  return course;
}

test('1,024 courses per mode, with perfect actions and fixed-tick replays', () => {
  const distinct = new Set();
  for (let seed = 0; seed < 1024; seed++) {
    let reference;
    for (const solo of [false, true]) {
      const course = boot(seed, solo);
      if (solo) assert.deepEqual(course, reference);
      else reference = course;
      distinct.add(course.join(''));
      const keys = new Uint8Array(END + 1);
      let expectedFlashes = 0;
      for (let i = 0; i < N; i++) {
        const mask = solo ? 1 : 3;
        keys.fill(course[i] & mask, due[i] - 36, i + 1 < N ? due[i+1] - 36 : END + 1);
        const transition = (course[i] ^ (course[i-1] || 0)) & mask;
        if (transition) expectedFlashes++;
      }
      let stage = 0, credited = 0;
      for (let tick = 1; tick <= END; tick++) {
        const gain = f.tick(keys[tick]);
        if (tick !== due[stage]) {
          assert.equal(gain, 0);
          continue;
        }
        const changed = !solo || Boolean((course[stage] ^ (course[stage-1] || 0)) & 1);
        assert.equal(f.result(stage), changed ? 15 : 7);
        assert.equal(gain, 300 + 10 * Math.min(stage+1, 5) + (changed ? 100 : 0));
        credited += gain;
        assert.equal(f.points(), credited);
        assert.equal(f.count(), ++stage);
        assert.equal(f.elapsed(), tick);
      }
      assert.equal(stage, N);
      // A clean full run has 20 base scores, a 5-step ramp and 15 capped bonuses.
      assert.equal(f.points(), 6900 + 100 * expectedFlashes);
      if (!solo) assert.equal(f.points(), 8900);
      assert.deepEqual(read().slice(0, 8), [END, N, credited, N, N, expectedFlashes, N, N]);
      const finish = read();
      boot(seed, solo);
      for (let tick = 1; tick <= END; tick++) f.tick(keys[tick]);
      assert.deepEqual(read(), finish);
    }
  }
  // A finite set of shuffled courses can contain collisions.
  assert.ok(distinct.size > 900);
});

test('changing seed after a partial round clears scores, keys, motion and pending changes', () => {
  const first = boot(20261226, false);
  for (let t = 1; t <= 270; t++) f.tick(t < 216 ? 0 : t <= 252 ? 3 : t % 4);
  assert.equal(f.points(), 410);
  assert.notDeepEqual(boot(20261227, true), first);
  assert.deepEqual(boot(20261226, true), first);
  for (let t = 1; t <= 252; t++) f.tick(t < 216 ? 0 : 1);
  assert.equal(f.result(0), 15);
  assert.equal(f.points(), 410);
  for (const seed of [-2147483648, -1, 0, 2147483647]) {
    assert.deepEqual(boot(seed, true), boot(seed, false));
  }
});

test('a held control is not a new transition, a missed wing breaks the streak', () => {
  for (const held of [0, 1, 2, 3]) {
    const course = boot(42, false);
    for (let t = 1; t <= END; t++) f.tick(held);
    assert.deepEqual(results(), course.map(v => v === held ? 7 : (3 ^ v ^ held)));
    // Each of the four distinct cues occurs five times. No two adjacent cues match.
    assert.equal(f.points(), 2550);
    assert.equal(f.linked(), 5);
    assert.equal(f.longest(), 1);
    assert.equal(f.flashes(), 0);
  }
  boot(42, false);
  for (let t = 1; t <= due[3]; t++) {
    const held = t < 216 ? 0 : t < 420 ? 3 : t < 828 ? 0 : 2;
    const gain = f.tick(held);
    if (t === due[2]) {
      assert.equal(gain, 100);
      assert.equal(f.streak(), 0);
      assert.equal(f.longest(), 2);
    }
  }
  assert.deepEqual(results().slice(0,4), [15,15,2,7]);
  assert.equal(f.streak(), 1);
  assert.equal(f.longest(), 2);
  assert.equal(f.points(), 410 + 420 + 100 + 310);
});

test('capture, clean and deliberate timing boundaries are separate', () => {
  for (const [lead, bits, points] of [
    [13,0,0], [14,3,260], [19,3,260], [20,11,360], [22,11,360],
    [23,15,410], [60,15,410], [61,7,310], [120,7,310]
  ]) {
    boot(0, false);
    for (let t = 1; t <= 252; t++) f.tick(t >= 252 - lead ? 3 : 0);
    assert.deepEqual([f.result(0), f.points()], [bits,points], 'tick lead ' + lead);
  }
});

test('extra taps cancel a flash, even on an unchanged wing, and rapid toggles cannot score', () => {
  for (const solo of [false, true]) {
    boot(14, solo);
    for (let t = 1; t <= 252; t++) f.tick(t === 120 || t >= 216 ? 3 : 0);
    assert.equal(f.result(0), 7);
    assert.equal(f.points(), 310);
    boot(14, solo);
    for (let t = 1; t <= END; t++) f.tick(t % 2 ? 3 : 0);
    assert.equal(f.points(), 0);
    assert.equal(f.flashes(), 0);
    assert.ok(results().every(v => v === (solo ? 2 : 0)));
    boot(14, solo);
    for (let t = 1; t <= 660; t++) {
      // Third cue asks only for the upper wing. The lower pilot taps unnecessarily.
      f.tick(t >= 216 && t < 420 ? 3 : t === 550 ? 2 : t >= 624 ? 1 : 0);
    }
    assert.equal(f.result(2), solo ? 15 : 7);
  }
});

test('the final gate is judged once, then the clock and both planes freeze at 3,600', () => {
  for (const solo of [false, true]) {
    const course = boot(0, solo);
    for (let t = 1; t <= 3510; t++) f.tick(course[f.count()]);
    assert.equal(f.count(), 19);
    assert.equal(f.result(19), -1);
    assert.ok(f.tick(course[19]) > 0);
    assert.equal(f.count(), 20);
    const total = f.points();
    for (let t = 3512; t <= END; t++) assert.equal(f.tick(t % 4), 0);
    assert.equal(f.elapsed(), END);
    assert.equal(f.points(), total);
    const finish = read();
    for (let t = 0; t < 1000; t++) assert.equal(f.tick(t % 4), 0);
    assert.deepEqual(read(), finish);
  }
});

test('two-position spring recurrence agrees with both input modes under changing controls', () => {
  for (const solo of [false, true]) {
    const course = boot(333, solo);
    const last = [0,0], prev = [0,0];
    let next = 0;
    for (let t = 1; t <= END; t++) {
      const held = ((Math.floor(t/31) & 1) | ((Math.floor(t/53) & 1) << 1));
      f.tick(held);
      for (const p of [0,1]) {
        const keys = solo && p === 1 && next < N ? course[next] : held;
        const goal = (keys >> p) & 1;
        const pos = last[p] + (last[p] - prev[p]) * (1 - 34/120) + (goal - last[p])/40;
        assert.ok(Math.abs(pos - f.position(p)) < 1e-11);
        assert.ok(Math.abs(120 * (pos - last[p]) - f.velocity(p)) < 1e-10);
        prev[p] = last[p];
        last[p] = pos;
      }
      if (t === due[next]) next++;
    }
  }
});
