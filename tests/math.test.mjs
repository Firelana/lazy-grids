import assert from 'node:assert/strict';
import { names, defaults, tracks, area, geometry, phi } from '../src/engine.ts';
import { svg } from '../src/render.ts';
const p = defaults(),
  eq = (x, y) => assert(Math.abs(x - y) < 1e-8);
assert.deepEqual(area(p, 1000, 1000), {
  x: 50,
  y: 50,
  w: 900,
  h: 900,
  d: 0
});
assert.throws(() => tracks(3, 40, 20, 0, [1, 1, 1], 'Center'));
for (let n = 1; n <= 64; n++) {
  let a = tracks(n, 999.5, 5, 0, Array(n).fill(1), 'Center');
  eq(a.at(-1)[0] + a.at(-1)[1], 999.5);
  for (let i = 1; i < n; i++) {
    eq(a[i][0] - a[i - 1][0] - a[i - 1][1], 5);
    eq(a[i][1], a[0][1]);
  }
}
let [path] = geometry(defaults('Phi'), 1000, 500);
eq(parseFloat(path.slice(1)), 1000 * (1 - 1 / phi));
assert(geometry(defaults('Rings'), 800, 500)[0].includes('A250 250'));
let axis = geometry(defaults('Axial'), 800, 500)[0].slice(1).split(/[ L]/).map(Number);
eq((axis[3] - axis[1]) / (axis[2] - axis[0]), Math.tan(Math.PI / 6));
let start = performance.now(),
  num = 0,
  errors = 0;
for (let [w, h] of [[1000, 1000], [1920, 480], [1280, 720], [1080, 1920], [3840, 2160], [500, 3000], [3000, 500], [853, 639], [16, 16], [32768, 16000]]) {
  for (let name of names) {
    let q = defaults(name);
    if (w === 16) Object.assign(q, {
      gap: 0,
      gy: 0,
      step: 3
    });
    try {
      let a = svg(w, h, [q]);
      assert(!/NaN|Infinity|undefined|<image/.test(a));
      assert(a.includes('viewBox="0 0 ' + w + ' ' + h + '"'));
      assert.equal(a, svg(w, h, [q]));
      num++;
    } catch (e) {
      if (!/too dense|Increase spacing/.test(e.message)) throw e;
      errors++;
    }
  }
}
console.log({
  num,
  guarded: errors,
  ms: performance.now() - start
});
for (let layer of ['Pixel', 'Modular', 'Golden spiral']) {
  let st = performance.now();
  for (let i = 0; i < 20; i++) svg(1920 + i, 1080, Array.from({
    length: 4
  }, (_, j) => ({
    ...defaults(layer),
    margin: j
  })));
  console.log(layer, '4 layers mean ms', (performance.now() - st) / 20);
}
