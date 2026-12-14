import assert from 'node:assert/strict';
import { geometry, defaults, layout, area, names, phi } from '../src/engine.ts';
import { svg } from '../src/render.ts';
let count = s => s.match(/M/g)?.length || 0;
let gen = (name, extra = {}) => geometry({
  ...defaults(name),
  ...extra
}, 900, 600);
let near = (a, b) => assert(Math.abs(a - b) < 1e-7, a + ' ≠ ' + b);
let [diag, other] = gen('14-line harmonic');
assert.equal(count(diag), 2);
assert.equal(count(other), 12);
assert(other.includes('M0 0L900 300'));
assert(other.includes('M0 300L450 0'));
let spiral = gen('Fibonacci spiral', {
  depth: 8
});
assert.equal(count(spiral[1]), 8);
let radii = [...spiral[0].matchAll(/A([0-9.]+) /g)].map(a => +a[1]).filter((_, i) => i % 2 === 0);
assert.equal(radii.length, 8);
for (let i = 0; i < 6; i++) near(radii[i], radii[i + 1] + radii[i + 2]);
near(radii[6], radii[7]);
let arcs = spiral[0].split('M').slice(1);
for (let i = 0; i < arcs.length - 1; i++) {
  let end = arcs[i].split(' ').slice(-2),
    start = arcs[i + 1].split('A')[0].split(' ');
  near(+start[0], +end[0]);
  near(+start[1], +end[1]);
}
let p = defaults('Hierarchical'),
  cells = layout(p, 900, 600);
for (let i = 0; i < 2; i++) {
  for (let j = 10; j < 100; j += 10) {
    let ops = '1,' + i + ',' + j;
    let a = layout({
      ...p,
      ops
    }, 900, 600);
    near(a[0][i + 2] + a[1][i + 2] + 20, cells[0][i + 2]);
    near(layout({
      ...p,
      ops: ops + ';1,2,2'
    }, 900, 600)[0][i + 2], cells[0][i + 2]);
  }
}
assert.throws(() => layout({
  ...p,
  ops: '1,2,2'
}, 900, 600));
assert.equal(count(gen('Flower of life').join('')), 19);
assert.equal(count(gen('Rosette')[0]), 16);
assert.equal(count(gen('Manual guides', {
  vGuides: '1,2,3',
  hGuides: '4,5'
}).join('')), 5);
assert.equal(count(gen('Responsive')[0]), 8);
assert.equal(count(gen('Custom geometry')[0]), 2);
assert.throws(() => gen('Custom geometry', {
  shapes: '3,0,0,-2,0'
}));
assert(geometry(defaults('YouTube safe'), 2048, 1152)[1].includes('h1235v338'));
for (let n of names) {
  let a = {
    ...defaults(n),
    rotation: 23,
    flipX: true,
    safe: true,
    crop: true,
    border: true,
    nested: 2,
    round: 30,
    shade: true
  };
  let s = svg(1280, 720, [a]);
  assert(s.includes('rotate(23) scale(-1 1)'));
  assert(s.includes('clip-path="url(#s0)"'));
  assert(!s.includes('fill-rule'));
  assert(svg(1280, 720, [a], true).includes('fill-rule'));
  assert(!s.includes('NaN'));
}
console.log('Advanced checks passed');
