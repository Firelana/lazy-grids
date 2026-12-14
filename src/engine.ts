export type Layer = ReturnType<typeof defaults>;
export const phi = (1 + Math.sqrt(5)) / 2;
export const groups = {
  Wordmark: 'Auto fit|Icon left|Icon right|Stacked|Type only',
  Editorial: 'Poster bands|Facing pages|Tri-fold|Z-fold|Gatefold|Dilatational|Transitional|Oblique lattice|Vanishing type',
  Layout: 'Modular|Columns|Rows|Hierarchical|Baseline|Manuscript|Golden columns|Fibonacci columns|Compound|Page canon|Swiss modules|Responsive|Margin & gutter',
  Alternative: 'Axial|Diagonal|Diagonal mesh|Radial|Polar|Rings|Diagonal hierarchy',
  Composition: 'Thirds|Fifths|Phi|Fibonacci spiral|Golden spiral|Golden triangle|Cross|Diagonals|Diagonal method|Rabatment|Baroque|Sinister',
  Symmetry: 'Armature|14-line harmonic|Root 2|Root 3|Double square|Root 5|Golden rectangle|Silver rectangle',
  Geometry: 'Square|Isometric|Triangular|Diamond|Hexagonal|Polygon|Vesica piscis|Golden circles|Fibonacci circles|Circle lattice|Bilateral|Cartesian|Custom geometry|Manual guides',
  Typography: 'Type metrics|4 point|8 point|Pixel|Icon|Letterform|Optical|YouTube safe',
  Specialized: 'Perspective|Two points|Three points|Trim|Axonometric|Flower of life|Rosette'
};
export const names = Object.values(groups).join('|').split('|');
export const isBrand = (n: string) => groups.Wordmark.split('|').includes(n);

export function brandDefaults() {
  return {
    word: 'Solvo',
    font: 'Arial',
    bold: true,
    tracking: 0,
    ink: '#202329',
    logo: 'sample',
    aspect: 1,
    ratio: 3.6,
    rise: .98,
    lower: .73,
    em: 1.4,
    capSize: .97,
    iconSize: 0,
    manual: 0,
    space: 0,
    height: 0,
    clear: 22,
    shift: 0,
    show: true,
    metrics: true,
    outline: true,
    center: false
  };
}
// Compare arrangements in local coordinates before applying the layer transform.

export function lockup(p: Layer, w: number, h: number) {
  let b = p.brand,
    solo = p.name === 'Type only';
  function plan(stacked: boolean) {
    let factor = solo ? 1 : stacked ? .39 : b.aspect > 1.45 ? .62 : b.aspect < .7 ? .49 : .55;
    let unit = b.height || factor * 100,
      ar = solo ? 0 : b.aspect;
    let pad = b.clear / 100;
    function size(s: number) {
      let H = solo ? 0 : s,
        L = ar * H,
        T = b.manual || s * unit / 100,
        B = b.ratio * T,
        G = solo ? 0 : b.space || s * (stacked ? .22 : .25),
        P = s * pad;
      let W = (stacked ? Math.max(L, B) : L + B + G) + 2 * P,
        V = (stacked ? H + T + G : Math.max(H, T + 2 * Math.abs(b.shift))) + 2 * P;
      return {
        H,
        L,
        T,
        B,
        G,
        P,
        W,
        V
      };
    }
    // Fit by bisection because fixed pixel overrides break uniform scaling.
    let low = 0,
      high = Math.max(w, h) * 20;
    for (let i = 0; i < 54; i++) {
      let mid = (low + high) / 2,
        q = size(mid);
      if (q.W > w || q.V > h) high = mid;else low = mid;
    }
    let scale = !solo && b.iconSize ? b.iconSize : low * .92;
    if (b.manual && solo) scale = Math.min(low, b.manual);
    let q = size(scale),
      {
        L,
        H,
        T,
        B,
        G,
        W,
        V,
        P
      } = q,
      reverse = p.name === 'Icon right';
    let left = (w - W) / 2 + P,
      top = (h - V) / 2 + P;
    let x = stacked ? (w - L) / 2 : reverse ? left + B + G : left,
      y = stacked ? top : (h - H) / 2;
    let tx = stacked ? (w - B) / 2 : reverse || solo ? left : left + L + G,
      ty = stacked ? top + H + G : (h - T) / 2 + b.shift;
    return {
      ...q,
      x,
      y,
      tx,
      ty,
      stacked,
      solo,
      ok: low > 1e-6 && W <= w + .001 && V <= h + .001,
      score: Math.min(T, H || T)
    };
  }
  let row = plan(false),
    col = plan(true);
  let recommend = col.ok && (!row.ok || col.score > row.score * 1.08) ? 'Stacked' : 'Icon left';
  let selected = p.name === 'Auto fit' ? recommend : p.name,
    q = selected === 'Stacked' ? col : row;
  check(q.ok, 'Reduce logo size, word height, gap or vertical shift to fit.');
  return {
    ...q,
    selected,
    recommend
  };
}

export function defaults(name = 'Modular') {
  return {
    name,
    visible: true,
    color: '#7245ff',
    accent: '#fa596d',
    weight: name === 'Pixel' ? .5 : 2,
    opacity: name === 'Pixel' ? 25 : 100,
    style: 'Solid',
    dash: 12,
    space: 8,
    rotation: name === 'Diagonal hierarchy' ? 25 : 0,
    flipX: false,
    flipY: false,
    margin: ['Manual guides', 'YouTube safe', 'Page canon', 'Trim'].includes(name) ? 0 : 5,
    right: 5,
    bottom: 5,
    left: 5,
    linked: true,
    percent: true,
    clip: true,
    border: false,
    inset: 0,
    stroke: 3,
    edge: '#34313d',
    edgeOpacity: 100,
    edgeStyle: 'Solid',
    round: 0,
    nested: 1,
    padding: 0,
    safe: false,
    showSafe: true,
    shade: false,
    crop: false,
    safePixelsW: 0,
    safePixelsH: 0,
    safeW: 80,
    safeH: 80,
    safeColor: '#00ac86',
    cols: 6,
    rows: 4,
    gap: 20,
    gy: 20,
    cell: 0,
    height: 0,
    square: false,
    align: ['Baseline', 'Type metrics'].includes(name) ? 'Start' : 'Center',
    mode: 'Blocks',
    ratios: '',
    hidden: '',
    focal: 60,
    step: 64,
    offset: name === 'Optical' ? 2 : 0,
    major: 4,
    count: 0,
    angle: name === 'Oblique lattice' ? -30 : 30,
    x: 50,
    y: 50,
    rays: 16,
    rings: 5,
    start: 0,
    sweep: name === 'Dilatational' ? 155 : 360,
    min: 0,
    radius: 0,
    length: 0,
    ratio: false,
    depth: 8,
    boxes: true,
    curve: true,
    fit: 'Contain',
    sides: 6,
    cap: 70,
    mid: 45,
    desc: 20,
    secondary: true,
    primary: true,
    base: 'Feature',
    ops: '',
    vGuides: name === 'Manual guides' ? '5' : '',
    hGuides: name === 'Manual guides' ? '5' : '',
    shapes: '2,10,10,50,40;3,35,30,20,0',
    slope: 45,
    level: 2,
    snap: true,
    marks: '',
    equalArc: 0,
    reverseCount: 0,
    frame: false,
    frameColor: '#ff644d',
    frameWidth: 2,
    brand: brandDefaults(),
    baselines: false,
    fold: 3
  };
}

export function check(ok: unknown, msg: string) {
  if (!ok) throw Error(msg);
}

export function area(p: Layer, W: number, H: number) {
  let m = (v: number, n: number) => (p.linked ? p.margin : v) * (p.percent ? n / 100 : 1);
  let x = m(p.left, W),
    y = m(p.margin, H),
    w = W - x - m(p.right, W),
    h = H - y - m(p.bottom, H);
  let d = p.inset + (p.border ? p.stroke * (2 * p.nested - 1) : 0) + p.padding;
  check(Math.min(w, h) > 2 * d, 'Reduce margins, border or padding.');
  return {
    x,
    y,
    w,
    h,
    d
  };
}

export function tracks(n: number, w: number, g: number, cell: number, weights: number[], align: string) {
  let sum = weights.reduce((a, b) => a + b, 0),
    free = w - g * (n - 1),
    unit = cell || free / sum;
  check(weights.length === n && weights.every(v => isFinite(v) && v > 0), 'Enter one positive weight per column.');
  check(unit > 0 && unit * sum <= free + 1e-7, 'Reduce gutter, cell size or track count.');
  let x = (free - unit * sum) * ({
    Start: 0,
    Center: .5,
    End: 1
  }[align] ?? 0);
  return weights.map(a => {
    let r = [x, a * unit];
    x += r[1] + g;
    return r;
  });
}

export function layout(p: Layer, w: number, h: number) {
  let cells: number[][] = [];
  if (p.base === 'Feature') {
    let a = (w - p.gap) * p.focal / 100,
      b = (h - p.gy * (p.rows - 1)) / p.rows;
    cells = [[0, 0, a, h]];
    for (let i = 0; i < p.rows; i++) cells.push([a + p.gap, i * (b + p.gy), w - a - p.gap, b]);
  } else if (p.base === 'Cover') {
    let h1 = (h - p.gy) * p.focal / 100,
      u = (w - p.gap) / 2;
    cells = [[0, 0, w, h1], [0, h1 + p.gy, u, h - h1 - p.gy], [u + p.gap, h1 + p.gy, u, h - h1 - p.gy]];
  } else cells = [[0, 0, w, h]];
  check(cells.every(a => a[2] > 0 && a[3] > 0), 'Reduce block gaps.');
  if (p.ops) for (let op of p.ops.split(';')) {
    let [id, axis, val] = op.split(',').map(Number);
    check(Number.isInteger(id) && id >= 1 && id <= cells.length && [0, 1, 2].includes(axis) && Number.isFinite(val), 'Reset splits before changing layout.');
    let a = cells[id - 1],
      b = a.slice();
    if (axis === 2) {
      check(Number.isInteger(val) && val >= 1 && val <= cells.length && val !== id, 'Select a different neighbor.');
      b = cells[val - 1];
      let same = (x: number, y: number) => Math.abs(x - y) < 1e-6;
      let j = [0, 1].find(j => same(a[1 - j], b[1 - j]) && same(a[3 - j], b[3 - j]) && same(Math.abs(a[j] - b[j]), (a[j] < b[j] ? a : b)[2 + j] + (j ? p.gy : p.gap)));
      check(j !== undefined, 'Merge only adjacent blocks sharing a complete edge.');
      let d = j!;
      a[d] = Math.min(a[d], b[d]);
      a[d + 2] += b[d + 2] + (d ? p.gy : p.gap);
      cells.splice(val - 1, 1);
    } else {
      let gap = axis ? p.gy : p.gap,
        size = a[axis + 2] - gap;
      check(size > 0 && val > 0 && val < 100, 'Decrease the gap or change the split.');
      a[axis + 2] = size * val / 100;
      b[axis] += a[axis + 2] + gap;
      b[axis + 2] = size - a[axis + 2];
      cells.splice(id, 0, b);
    }
  }
  return cells;
}

export function geometry(p: Layer, w: number, h: number) {
  const N = p.name,
    A = Math.PI / 180,
    X = w * p.x / 100,
    Y = h * p.y / 100,
    D = Math.hypot(w, h),
    R = Math.min(w, h) / 2,
    M = Math.max(w, h);
  let paths = ['', ''],
    k = 0,
    items = 0,
    hide = new Set(p.hidden.split(',').map(Number));
  function add(s: string) {
    check(++items <= 12000, 'Grid too dense. Increase spacing or reduce dimensions.');
    if (!hide.has(items)) paths[k] += s;
  }
  function line(a: number, b: number, c: number, d: number) {
    add('M' + a + ' ' + b + 'L' + c + ' ' + d);
  }
  function box(a: number, b: number, c: number, d: number) {
    add('M' + a + ' ' + b + 'h' + c + 'v' + d + 'h' + -c + 'Z');
  }
  function arc(x: number, y: number, r: number, start = 0, sweep = 360) {
    let point = (a: number) => [x + r * Math.cos(a * A), y + r * Math.sin(a * A)].join(' ');
    let s = 'A' + r + ' ' + r + ' 0 0 1 ';
    add('M' + point(start) + s + point(start + sweep / 2) + s + point(start + sweep));
  }
  function mesh(deg: number, step: number, n = 0, gap = 0) {
    let a = Math.cos(deg * A),
      b = Math.sin(deg * A),
      t = n ? (n - 1) / 2 : Math.ceil((D + Math.hypot(X - w / 2, Y - h / 2)) / step);
    check(t <= 5500 && gap < step, 'Increase spacing or reduce the gutter.');
    for (let i = -t; i <= t; i++) for (let j of gap ? [-gap / 2, gap / 2] : [0]) {
      let x = X - b * (i * step + j),
        y = Y + a * (i * step + j),
        l = D + Math.abs(X) + Math.abs(Y);
      line(x - a * l, y - b * l, x + a * l, y + b * l);
    }
  }
  // Project each corner onto the opposite diagonal.
  function arm(x: number, y: number, u: number, v: number) {
    box(x, y, u, v);
    line(x, y, x + u, y + v);
    line(x, y + v, x + u, y);
    k = 1;
    let t = u * u / (u * u + v * v);
    for (let a of [0, 1]) for (let b of [0, 1]) line(x + a * u, y + b * v, x + (a ? 1 - t : t) * u, y + (b ? t : 1 - t) * v);
  }
  let c = p.cols,
    r = p.rows,
    g = p.gap,
    f = p.focal / 100,
    step = p.step,
    rad = p.radius || R;
  switch (N) {
    case 'Auto fit':
    case 'Icon left':
    case 'Icon right':
    case 'Stacked':
    case 'Type only':
      {
        let q = lockup(p, w, h),
          {
            x,
            y,
            L,
            H,
            tx,
            ty,
            B,
            T,
            W,
            V
          } = q;
        if (!q.solo) box(x, y, L, H);
        box(tx, ty, B, T);
        if (p.brand.outline) box((w - W) / 2, (h - V) / 2, W, V);
        k = 1;
        if (p.brand.metrics) {
          let base = ty + T * p.brand.rise;
          for (let v of [base, base - T * p.brand.lower, base - T * p.brand.capSize]) line(0, v, w, v);
        }
        if (p.brand.center) {
          line(w / 2, 0, w / 2, h);
          line(0, h / 2, w, h / 2);
        }
        break;
      }
    case 'Dilatational':
      for (let i = 1; i <= p.rings; i++) arc(X, Y, rad * i / p.rings, p.start, p.sweep);
      break;
    case 'Transitional':
      for (let i = 0; i < r; i++) {
        let z = (i + .5) * h / r;
        add('M0 ' + z + ' C' + w * .35 + ' ' + (z - step) + ' ' + w * .65 + ' ' + (z + step) + ' ' + w + ' ' + z);
      }
      break;
    case 'Facing pages':
      {
        let a = w / 2;
        line(a, 0, a, h);
        for (let i of [0, 1]) {
          box(i * a + (i ? 1 : 2) * a / 9, h / 9, 2 * a / 3, 2 * h / 3);
          k = 1;
          line(i * a, i ? h : 0, (i + 1) * a, i ? 0 : h);
        }
        break;
      }
    case 'Tri-fold':
    case 'Gatefold':
    case 'Z-fold':
      {
        let fs = N === 'Gatefold' ? [.25, .75] : N === 'Tri-fold' ? [(w - 2 * p.fold) / 3 / w, (2 * w - p.fold) / 3 / w] : [1 / 3, 2 / 3];
        check(fs[0] > 0, 'Reduce fold allowance.');
        for (let t of fs) line(w * t, 0, w * t, h);
        if (g) {
          k = 1;
          for (let t of fs) {
            line(w * t - g / 2, 0, w * t - g / 2, h);
            line(w * t + g / 2, 0, w * t + g / 2, h);
          }
        }
        break;
      }
    case 'Poster bands':
      {
        let t = h * f;
        check(t > p.gy && h - t > p.gy, 'Reduce gutter.');
        box(0, 0, w, t - p.gy / 2);
        k = 1;
        for (let [x, u] of tracks(c, w, g, 0, Array(c).fill(1), 'Start')) box(x, t + p.gy / 2, u, h - t - p.gy / 2);
        break;
      }
    case 'Oblique lattice':
      mesh(p.angle, step);
      mesh(p.slope, step);
      break;
    case 'Vanishing type':
      for (let i = 0; i <= r; i++) {
        let t = i / r;
        line(0, h * t, w, Y + (h * t - Y) * f);
      }
      break;
    case '14-line harmonic':
      {
        line(0, 0, w, h);
        line(w, 0, 0, h);
        k = 1;
        for (let x of [0, w]) for (let y of [0, h]) {
          line(x, y, w - x, h / 2);
          line(x, y, w / 2, h - y);
          line(x, h / 2, w / 2, y);
        }
        break;
      }
    case 'Fibonacci spiral':
      {
        check(p.boxes || p.curve, 'Enable the spiral or construction boxes.');
        check(p.depth >= 2, 'Use at least two Fibonacci squares.');
        let sizes = [1, 1];
        while (sizes.length < Math.max(2, p.depth)) sizes.push(sizes.at(-1)! + sizes.at(-2)!);
        let u = sizes.at(-1)!,
          v = u + sizes.at(-2)!,
          scale = (p.fit === 'Contain' ? Math.min : Math.max)(w / v, h / u);
        let a = (w - v * scale) / 2,
          b = (h - u * scale) / 2,
          U = v * scale,
          V = u * scale;
        sizes.reverse().forEach((side, i) => {
          let q = side * scale,
            dir = i % 4,
            x = a + (dir === 2 ? U - q : 0),
            y = b + (dir === 3 ? V - q : 0);
          if (p.boxes) {
            k = 1;
            box(x, y, q, q);
          }
          if (p.curve) {
            k = 0;
            arc(x + (dir === 0 || dir === 3 ? q : 0), y + (dir < 2 ? q : 0), q, 180 + i * 90, 90);
          }
          if (dir === 0) a += q;
          if (dir === 1) b += q;
          if (dir % 2) V -= q;else U -= q;
        });
        break;
      }
    case 'Swiss modules':
    case 'Responsive':
    case 'Margin & gutter':
      {
        let n = N === 'Responsive' ? w < 600 ? 4 : w < 1000 ? 8 : 12 : c;
        let xs = tracks(n, w, g, 0, Array(n).fill(1), 'Start');
        for (let [x, u] of xs) box(x, 0, u, h);
        k = 1;
        if (N === 'Swiss modules') {
          let ys = tracks(r, h, p.gy, 0, Array(r).fill(1), 'Start');
          for (let [y, v] of ys) {
            line(0, y, w, y);
            line(0, y + v, w, y + v);
          }
          if (p.baselines) for (let [top, v] of ys) for (let y = top + step; y < top + v - 1e-6; y += step) line(0, y, w, y);
        } else box(0, 0, w, h);
        break;
      }
    case 'Diagonal hierarchy':
    case 'Hierarchical':
      {
        let blocks = layout(p, w, h);
        blocks.forEach(([x, y, u, v], i) => {
          k = i ? 1 : 0;
          box(x, y, u, v);
        });
        break;
      }
    case 'Letterform':
    case 'Optical':
      {
        let baseline = h * .8;
        check(p.cap > p.mid && p.cap <= 80 && p.desc <= 20, 'Keep cap above x-height and fit within the 80/20 line box.');
        for (let z of [0, -p.cap, -p.mid, p.desc]) line(0, baseline + h * z / 100, w, baseline + h * z / 100);
        k = 1;
        if (N === 'Letterform') for (let i = 0; i <= c; i++) line(w * i / c, 0, w * i / c, h);else for (let z of [p.offset, -p.cap * h / 100 - p.offset, -p.mid * h / 100 - p.offset]) line(0, baseline + z, w, baseline + z);
        break;
      }
    case 'YouTube safe':
      {
        let scale = Math.min(w / 2048, h / 1152);
        box((w - 2048 * scale) / 2, (h - 1152 * scale) / 2, 2048 * scale, 1152 * scale);
        k = 1;
        box((w - 1235 * scale) / 2, (h - 338 * scale) / 2, 1235 * scale, 338 * scale);
        break;
      }
    case 'Axonometric':
      mesh(p.angle, step);
      mesh(180 - p.slope, step);
      k = 1;
      mesh(90, step);
      break;
    case 'Flower of life':
      {
        let q = R / (2 * p.level + 1);
        for (let i = -p.level; i <= p.level; i++) for (let j = -p.level; j <= p.level; j++) {
          if (Math.abs(i + j) <= p.level) {
            k = i || j ? 1 : 0;
            arc(X + (2 * i + j) * q / 2, Y + j * q * Math.sqrt(3) / 2, q);
          }
        }
        break;
      }
    case 'Rosette':
      {
        for (let i = 0; i < p.rays; i++) {
          let t = i * Math.PI * 2 / p.rays;
          arc(X + rad * .5 * Math.cos(t), Y + rad * .5 * Math.sin(t), rad * .5);
        }
        k = 1;
        arc(X, Y, rad);
        break;
      }
    case 'Custom geometry':
      {
        for (let row of p.shapes.split(';')) {
          let [kind, x, y, u, v] = row.split(',').map(Number);
          check([kind, x, y, u, v].every(Number.isFinite) && [1, 2, 3].includes(kind) && Math.max(...[x, y, u, v].map(Math.abs)) <= 32768, 'Use 1,x,y,x2,y2 or 2,x,y,width,height or 3,x,y,radius,0.');
          if (kind === 1) line(x, y, u, v);else if (kind === 2) {
            check(u > 0 && v > 0, 'Use positive sides.');
            box(x, y, u, v);
          } else {
            check(u > 0, 'Use positive radius.');
            arc(x, y, u);
          }
        }
        break;
      }
    case 'Manual guides':
      {
        for (let [i, list] of [p.vGuides, p.hGuides].entries()) {
          k = i;
          if (list.trim()) for (let value of list.split(',')) {
            let t = Number(value);
            check(Number.isFinite(t) && t >= 0 && t <= (i ? h : w), 'Guide outside live area.');
            if (i) line(0, t, w, t);else line(t, 0, t, h);
          }
        }
        break;
      }
    case 'Columns':
    case 'Rows':
    case 'Modular':
    case 'Golden columns':
    case 'Fibonacci columns':
    case 'Compound':
      {
        if (N === 'Rows') c = 1;
        if (N !== 'Modular' && N !== 'Rows') r = 1;
        let weights = Array(c).fill(1);
        if (N === 'Golden columns') weights = weights.map((_, i) => phi ** i);else if (N === 'Fibonacci columns') {
          for (let i = 2; i < c; i++) weights[i] = weights[i - 1] + weights[i - 2];
        } else if (p.ratios && N !== 'Rows' && !(N === 'Modular' && p.square)) weights = p.ratios.split(',').map(Number);
        let size = p.square && N === 'Modular' ? Math.min((w - g * (c - 1)) / c, (h - p.gy * (r - 1)) / r) : 0;
        let xs = tracks(c, w, g, size || p.cell, weights, p.align),
          ys = tracks(r, h, p.gy, size || p.height, Array(r).fill(1), p.align);
        if (p.mode === 'Blocks') {
          for (let [y, b] of ys) for (let [x, a] of xs) box(x, y, a, b);
        } else {
          for (let x of new Set(xs.flatMap(([x, a]) => [x, x + a]))) line(x, 0, x, h);
          k = 1;
          for (let y of new Set(ys.flatMap(([y, b]) => [y, y + b]))) line(0, y, w, y);
        }
        if (N === 'Compound') {
          k = 1;
          for (let i = 1; i < p.rows; i++) line(w * i / p.rows, 0, w * i / p.rows, h);
        }
        break;
      }
    case 'Manuscript':
      box(0, 0, w, h);
      break;
    case 'Page canon':
      box(w / 9, h / 9, 2 * w / 3, 2 * h / 3);
      k = 1;
      line(0, 0, w, h);
      break;
    case 'Type metrics':
    case 'Baseline':
      {
        let n = p.count || Math.floor((h - p.offset) / step) + 1;
        check(n > 0 && p.offset + (n - 1) * step <= h, 'Adjust baseline count or offset.');
        let slack = h - p.offset - (n - 1) * step;
        for (let i = 0; i < n; i++) {
          let y = p.offset + i * step + slack * (p.align === 'Start' ? 0 : p.align === 'Center' ? .5 : 1);
          k = i % p.major ? 1 : 0;
          line(0, y, w, y);
          if (N === 'Type metrics') {
            k = 1;
            for (let v of [-p.cap, -p.mid, p.desc]) line(0, y + step * v / 100, w, y + step * v / 100);
          }
        }
        break;
      }
    case 'Axial':
      {
        let a = Math.cos(A * p.angle),
          b = Math.sin(A * p.angle),
          l = (p.length || R) / 2;
        line(X - 3 * D * a, Y - 3 * D * b, X + 3 * D * a, Y + 3 * D * b);
        k = 1;
        for (let i = 0; i < c; i++) {
          let t = p.marks ? p.marks.split(',').map(Number)[i] : (i - (c - 1) / 2) * step;
          check(Number.isFinite(t), 'Provide one position per crossbar.');
          let x = X + t * a,
            y = Y + t * b;
          line(x - l * b, y + l * a, x + l * b, y - l * a);
        }
        break;
      }
    case 'Diagonal':
    case 'Diagonal mesh':
      mesh(p.angle, step, p.count, g);
      if (N === 'Diagonal mesh') {
        k = 1;
        mesh(p.angle + 90, step, p.reverseCount || p.count, g);
      }
      break;
    case 'Radial':
    case 'Polar':
    case 'Rings':
      if (p.equalArc && N !== 'Radial') rad = p.min + p.equalArc * p.rings;
      if (N !== 'Rings') for (let i = 0; i < p.rays + (p.sweep < 360 ? 1 : 0); i++) {
        let a = A * (p.start + p.sweep * i / p.rays),
          l = p.length || (N === 'Polar' ? rad : 3 * D);
        line(X + p.min * Math.cos(a), Y + p.min * Math.sin(a), X + l * Math.cos(a), Y + l * Math.sin(a));
      }
      if (N !== 'Radial') {
        check(rad > p.min, 'Increase outer radius.');
        k = N === 'Polar' ? 1 : 0;
        for (let i = 1; i <= p.rings; i++) arc(X, Y, p.min + (rad - p.min) * (p.ratio ? phi ** (i - p.rings) : i / p.rings), p.start, p.sweep);
      }
      break;
    case 'Thirds':
    case 'Fifths':
    case 'Cross':
    case 'Phi':
      {
        let n = N === 'Thirds' ? 3 : N === 'Fifths' ? 5 : N === 'Cross' ? 2 : 3;
        for (let i = 1; i < n; i++) {
          let t = N === 'Phi' ? i === 1 ? 1 - 1 / phi : 1 / phi : i / n;
          line(w * t, 0, w * t, h);
          line(0, h * t, w, h * t);
        }
        break;
      }
    case 'Golden spiral':
      {
        check(p.boxes || p.curve, 'Enable the spiral or construction boxes.');
        let u = (p.fit === 'Contain' ? Math.min : Math.max)(w / phi, h),
          x = (w - phi * u) / 2,
          y = (h - u) / 2;
        let a = x,
          b = y,
          U = u * phi,
          V = u;
        if (p.boxes) {
          k = 1;
          box(a, b, U, V);
          for (let i = 0; i < p.depth; i++) {
            let q = Math.min(U, V);
            switch (i % 4) {
              case 0:
                box(a, b, q, q);
                a += q;
                U -= q;
                break;
              case 1:
                box(a, b, q, q);
                b += q;
                V -= q;
                break;
              case 2:
                U -= q;
                box(a + U, b, q, q);
                break;
              case 3:
                V -= q;
                box(a, b + V, q, q);
            }
          }
        }
        if (p.curve) {
          k = 0;
          let ox = x + u / (1 - phi ** -4),
            oy = y + u / phi / (1 - phi ** -4),
            dx = x - ox,
            dy = y + u - oy,
            s = '';
          for (let i = 0; i <= p.depth * 96; i++) {
            let t = i / 96,
              l = phi ** -t,
              z = t * Math.PI / 2;
            s += (i ? 'L' : 'M') + (ox + l * (dx * Math.cos(z) - dy * Math.sin(z))) + ' ' + (oy + l * (dx * Math.sin(z) + dy * Math.cos(z)));
          }
          add(s);
        }
        break;
      }
    case 'Golden triangle':
      {
        let t = w * w / (D * D);
        line(0, 0, w, h);
        k = 1;
        line(w, 0, t * w, t * h);
        line(0, h, (1 - t) * w, (1 - t) * h);
        break;
      }
    case 'Diagonal method':
      for (let a of [0, 1]) for (let b of [0, 1]) line(w * a, h * b, w * a + (1 - 2 * a) * 2 * R, h * b + (1 - 2 * b) * 2 * R);
      break;
    case 'Rabatment':
      for (let t of [2 * R, M - 2 * R]) w > h ? line(t, 0, t, h) : line(0, t, w, t);
      break;
    case 'Baroque':
    case 'Sinister':
    case 'Diagonals':
      if (N !== 'Sinister') line(0, h, w, 0);
      if (N !== 'Baroque') line(0, 0, w, h);
      break;
    case 'Armature':
      arm(0, 0, w, h);
      break;
    case 'Root 2':
    case 'Root 3':
    case 'Root 5':
    case 'Double square':
    case 'Golden rectangle':
    case 'Silver rectangle':
      {
        let q = N.startsWith('Root') ? Math.sqrt(+N.slice(-1)) : N === 'Double square' ? 2 : N === 'Golden rectangle' ? phi : 1 + Math.SQRT2;
        if (h > w) q = 1 / q;
        let b = Math.min(h, w / q);
        arm((w - q * b) / 2, (h - b) / 2, q * b, b);
        break;
      }
    case 'Square':
    case 'Pixel':
    case '4 point':
    case '8 point':
    case 'Icon':
      {
        let t = N === 'Pixel' ? 1 : N === 'Square' ? step : N === 'Icon' ? R / 6 : parseInt(N);
        for (let x = 0; x <= w; x += t) line(x, 0, x, h);
        for (let y = 0; y <= h; y += t) line(0, y, w, y);
        if (N === 'Icon') {
          k = 1;
          arc(w / 2, h / 2, R);
          arc(w / 2, h / 2, R * .75);
        }
        break;
      }
    case 'Diamond':
      mesh(45, step);
      mesh(-45, step);
      break;
    case 'Triangular':
    case 'Isometric':
      for (let a of [0, 60, 120]) mesh(a + (N === 'Isometric' ? 30 : 0), step);
      break;
    case 'Hexagonal':
    case 'Polygon':
      {
        function polygon(x: number, y: number, r: number, n: number) {
          let d = '';
          for (let i = 0; i < n; i++) {
            let t = 2 * Math.PI * i / n;
            d += (i ? 'L' : 'M') + (x + r * Math.cos(t)) + ' ' + (y + r * Math.sin(t));
          }
          add(d + 'Z');
        }
        if (N === 'Polygon') polygon(X, Y, rad, p.sides);else for (let i = 0; i <= w / (1.5 * step) + 1; i++) for (let j = -1; j <= h / (Math.sqrt(3) * step) + 1; j++) polygon(i * 1.5 * step, (j + i % 2 / 2) * Math.sqrt(3) * step, step, 6);
        break;
      }
    case 'Vesica piscis':
      {
        let t = Math.min(w / 3, h / 2);
        arc(w / 2 - t / 2, h / 2, t);
        arc(w / 2 + t / 2, h / 2, t);
        break;
      }
    case 'Circle lattice':
      for (let i = 0; i < w; i += step) for (let j = 0; j < h; j += step) arc(i + step / 2, j + step / 2, step / 2);
      break;
    case 'Golden circles':
    case 'Fibonacci circles':
      {
        let a = 1,
          b = 2;
        for (let i = 0; i < p.rings; i++) {
          arc(X, Y, rad / (N === 'Golden circles' ? phi ** i : a));
          [a, b] = [b, a + b];
        }
        break;
      }
    case 'Cartesian':
      {
        line(X, 0, X, h);
        line(0, Y, w, Y);
        k = 1;
        for (let i = Math.ceil(-X / step); X + i * step <= w; i++) if (i) line(X + i * step, 0, X + i * step, h);
        for (let i = Math.ceil(-Y / step); Y + i * step <= h; i++) if (i) line(0, Y + i * step, w, Y + i * step);
        break;
      }
    case 'Bilateral':
      line(X, 0, X, h);
      break;
    case 'Trim':
      box(0, 0, w, h);
      check(R > step, 'Reduce trim inset.');
      k = 1;
      box(step, step, w - step * 2, h - step * 2);
      break;
    default:
      for (let [a, b] of N === 'Perspective' ? [[X, Y]] : N === 'Two points' ? [[X - w, Y], [X + w, Y]] : [[X - w, Y], [X + w, Y], [X, Y - h]]) {
        for (let i = 0; i <= c; i++) {
          line(a, b, w * i / c, h);
          if (b >= 0) line(a, b, w * i / c, 0);
        }
        k = 1;
      }
  }
  return paths;
}
