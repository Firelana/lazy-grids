const $ = id => document.getElementById(id),
  clone = structuredClone;
const icons = {
  undo: 'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  redo: 'M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
  swap: 'M3 7h18l-4-4M21 17H3l4 4',
  lock: 'M6 10h12v11H6ZM8 10V6a4 4 0 0 1 8 0v4',
  unlock: 'M6 10h12v11H6ZM8 10V6a4 4 0 0 1 8 0',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  fit: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 9h8v6H8Z',
  full: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  upload: 'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M15 8h1',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  save: 'M4 3h13l3 3v15H4ZM8 3v6h8V3M8 21v-8h8v8',
  view: 'M2 7h20M2 17h20M7 4v6m10 4v6',
  fav: 'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z',
  recent: 'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v6l4 2',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6'
};

function icon(key) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + icons[key] + '"/></svg>';
}

function bind(id, title, fn, key = id) {
  let el = $(id);
  el.className = 'icon';
  el.title = title;
  el.setAttribute('aria-label', title);
  el.innerHTML = icon(key);
  el.onclick = fn;
}
const fresh = () => ({
  W: 1600,
  H: 1000,
  i: 0,
  list: [defaults()],
  lock: false
});
let state = fresh(),
  prefs = {
    favs: [],
    recent: [],
    saved: [],
    looks: [],
    light: false,
    bg: '#ffffff',
    checker: false,
    rulers: false,
    xy: true
  },
  past = [],
  future = [],
  layerTab = false,
  pan = [0, 0],
  z = 0,
  scale = 1,
  drag,
  frame,
  artURL,
  hidden = false,
  valid = false,
  last = '',
  lastTime = 0;
try {
  let cache = JSON.parse(localStorage.lazyGrids);
  state = cache.state;
  Object.assign(prefs, cache.prefs);
} catch {}

function persist() {
  try {
    localStorage.lazyGrids = JSON.stringify({
      state,
      prefs
    });
  } catch {
    $('message').textContent = 'Storage unavailable';
  }
}
const active = () => state.list[state.i],
  stage = $('stage'),
  paper = $('paper'),
  modal = $('modal');

function remember(key = '') {
  if (!key || key !== last || Date.now() - lastTime > 600) {
    past.push(clone(state));
    if (past.length > 80) past.shift();
  }
  last = key;
  lastTime = Date.now();
  future = [];
}

function historyMove(from, to) {
  if (from.length) {
    to.push(state);
    state = from.pop();
    last = '';
    refresh();
  }
}

function change(fn) {
  remember();
  fn();
  refresh();
}

function draw() {
  let {
      W,
      H,
      list
    } = state,
    p = active();
  valid = false;
  try {
    let body = svg(W, H, list, true);
    scale = z || Math.min((stage.clientWidth - 64) / W, (stage.clientHeight - 120) / H);
    scale = Math.max(.0001, scale);
    let l = (stage.clientWidth - W * scale) / 2 + pan[0],
      t = (stage.clientHeight - H * scale) / 2 + pan[1] - 15;
    Object.assign(paper.style, {
      left: l + 'px',
      top: t + 'px',
      width: W * scale + 'px',
      height: H * scale + 'px',
      background: prefs.checker ? 'repeating-conic-gradient(#ccc 0 25%,white 0 50%) 0 0/20px 20px' : prefs.bg
    });
    let old = $('drawing').querySelector('path'),
      prev = old?.getAttribute('d');
    $('drawing').innerHTML = body;
    brandPreview(p, W, H);
    let next = $('drawing').querySelector('path'),
      newD = next?.getAttribute('d');
    if (prev && newD && prev !== newD && prev.length < 4000 && newD.length < 4000 && ['gap', 'gy', 'margin', 'padding', 'cell', 'height', 'focal'].includes(last) && prev.replace(/[^a-z]/gi, '') === newD.replace(/[^a-z]/gi, '') && !matchMedia('(prefers-reduced-motion: reduce)').matches) next.animate([{
      d: 'path("' + prev + '")'
    }, {
      d: 'path("' + newD + '")'
    }], {
      duration: 115,
      easing: 'ease-out'
    });
    $('drawing').hidden = hidden && !isBrand(p.name);
    if (hidden && isBrand(p.name)) $('drawing').querySelectorAll('path[stroke],g[stroke]').forEach(el => el.style.visibility = 'hidden');
    densePreview(body, scale, W, H);
    extrasDraw(p, W, H, scale);
    $('tag').textContent = W + ' × ' + H + ' px';
    $('zoom').textContent = +(scale * 100).toFixed(1) + '%';
    $('info').textContent = p.name + '  /  ' + W + ' × ' + H + ' px';
    let pin = $('pin');
    pin.hidden = hidden || !p.visible || !origin(p.name);
    if (!pin.hidden) {
      let {
          x,
          y,
          w,
          h,
          d
        } = area(p, W, H),
        a = p.rotation * Math.PI / 180,
        u = (p.x / 100 - .5) * (w - 2 * d) * (p.flipX ? -1 : 1),
        v = (p.y / 100 - .5) * (h - 2 * d) * (p.flipY ? -1 : 1);
      pin.style.left = (x + w / 2 + u * Math.cos(a) - v * Math.sin(a)) * scale + 'px';
      pin.style.top = (y + h / 2 + u * Math.sin(a) + v * Math.cos(a)) * scale + 'px';
    }
    let cv = $('ruler');
    cv.hidden = !prefs.rulers;
    if (prefs.rulers) {
      cv.width = stage.clientWidth;
      cv.height = stage.clientHeight;
      let ctx = cv.getContext('2d');
      ctx.fillStyle = '#242529';
      ctx.fillRect(0, 0, cv.width, 18);
      ctx.fillRect(0, 0, 18, cv.height);
      ctx.fillStyle = '#ddd';
      let jump = Math.max(1, Math.ceil(55 / scale / 10) * 10);
      for (let i = 0; i <= W; i += jump) ctx.fillText(i, l + i * scale, 13);
      ctx.rotate(-Math.PI / 2);
      for (let i = 0; i <= H; i += jump) ctx.fillText(i, -t - i * scale, 13);
    }
    $('error').textContent = '';
    valid = true;
  } catch (e) {
    $('error').textContent = e.message;
    revision++;
    if ($('dense')) $('dense').hidden = true;
    if ($('handles')) $('handles').replaceChildren();
    $('drawing').innerHTML = '';
    $('pin').hidden = true;
  }
  $('exportBtn').disabled = !valid;
  $('undo').disabled = !past.length;
  $('redo').disabled = !future.length;
}

function schedule() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(draw);
}

function fit() {
  pan = [0, 0];
  z = 0;
  draw();
}

function zoom(q) {
  z = Math.min(100, Math.max(.0001, scale * q));
  draw();
}
bind('fit', 'Fit canvas', fit);
bind('plus', 'Zoom in', () => zoom(1.25));
bind('minus', 'Zoom out', () => zoom(.8));
bind('undo', 'Undo', () => historyMove(past, future));
bind('redo', 'Redo', () => historyMove(future, past));
bind('swap', 'Swap dimensions', () => change(() => {
  [state.W, state.H] = [state.H, state.W];
  z = 0;
}));
bind('upload', 'Open local artwork', () => $('photo').click());
$('photo').onchange = e => {
  let file = e.target.files[0];
  if (file) {
    URL.revokeObjectURL(artURL);
    $('art').src = artURL = URL.createObjectURL(file);
    $('art').hidden = false;
    e.target.value = '';
  }
};
bind('eye', 'Toggle grid overlay', () => {
  hidden = !hidden;
  draw();
  $('message').textContent = hidden ? 'Overlay hidden' : '';
});
bind('full', 'Fullscreen', () => document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen());
new ResizeObserver(schedule).observe(stage);
stage.onwheel = e => {
  e.preventDefault();
  zoom(e.deltaY > 0 ? .9 : 1.11);
};
stage.onpointerdown = e => {
  if (e.target.closest('button,.tools,.handle')) return;
  stage.setPointerCapture(e.pointerId);
  drag = [e.clientX, e.clientY, ...pan, e.target === $('pin')];
  if (drag[4]) remember();
};
stage.onpointermove = e => {
  let b = paper.getBoundingClientRect(),
    x = (e.clientX - b.left) / scale,
    y = (e.clientY - b.top) / scale;
  if (prefs.xy) $('coords').textContent = 'X ' + Math.round(x) + '   Y ' + Math.round(y);
  if (!drag) return;
  if (drag[4]) {
    let p = active(),
      q = area(p, state.W, state.H),
      a = -p.rotation * Math.PI / 180,
      u = x - q.x - q.w / 2,
      v = y - q.y - q.h / 2;
    let val = t => Math.min(200, Math.max(-100, Math.round(50 + t * 100)));
    p.x = val((u * Math.cos(a) - v * Math.sin(a)) / (q.w - 2 * q.d) * (p.flipX ? -1 : 1));
    p.y = val((u * Math.sin(a) + v * Math.cos(a)) / (q.h - 2 * q.d) * (p.flipY ? -1 : 1));
    if (p.snap && !e.altKey) for (let key of ['x', 'y']) for (let m of [0, 50, 100]) if (Math.abs(p[key] - m) <= 2) p[key] = m;
  } else pan = [drag[2] + e.clientX - drag[0], drag[3] + e.clientY - drag[1]];
  schedule();
};
stage.onlostpointercapture = () => {
  if (drag?.[4]) panel();
  drag = null;
  persist();
};
for (let key of ['W', 'H']) $(key).oninput = e => {
  let v = +e.target.value,
    other = key === 'W' ? 'H' : 'W';
  if (!Number.isInteger(v) || v < 1 || v > 32768) {
    $('error').textContent = 'Enter 1 to 32,768 whole pixels.';
    $('exportBtn').disabled = true;
    return;
  }
  remember(key);
  if (state.lock) $(other).value = state[other] = Math.max(1, Math.round(v * state[other] / state[key]));
  state[key] = v;
  z = 0;
  pan = [0, 0];
  schedule();
  persist();
};
const opt = (values, v) => values.map(a => '<option ' + (v === a ? 'selected' : '') + '>' + a + '</option>').join('');
const origin = n => /Axial|Diagonal$|Diagonal mesh|Radial|Polar|Rings|Polygon|circles|Bilateral|Perspective|points|Rosette|Flower|Cartesian/.test(n);
const guide = {
  Wordmark: 'Size the name to the visible symbol. Export guides independently.',
  Editorial: 'Flexible print and type layouts. Confirm folding tolerances with the printer.',
  Layout: 'Divide the live area after subtracting gutters. Use for editorial pages, posters and interface layouts.',
  Alternative: 'Use an axis or polar origin to organize directional compositions for posters and badges.',
  Composition: 'Use intersections and diagonals to position focal points in photographs and banners.',
  Symmetry: 'Construct a fitted rectangle with crossing diagonals and perpendiculars from each corner. Useful for page proportions.',
  Geometry: 'Equal distances, angles or radius progressions provide repeatable logo construction guides.',
  Typography: 'Use a consistent pixel rhythm for type or interface elements.',
  Specialized: 'Construction aids for illustration and production layouts.'
};
const category = n => Object.keys(groups).find(k => groups[k].split('|').includes(n));
const tips = {
  Modular: 'Align image and text blocks. Each width is (live width − total gutters) ÷ columns.',
  Columns: 'Divide the usable width by the sum of weights. Enter comma-separated weights for asymmetric columns.',
  Hierarchical: 'One feature block and a stack of supporting blocks. Flip to move the feature.',
  Axial: 'Drag the axis origin. Guides meet the axis at 90°.',
  Polar: 'Drag the origin to position spokes and rings.',
  Phi: 'The golden ratio places guides at 38.2% and 61.8%.',
  'Golden spiral': 'Logarithmic spiral sampled every 0.9375°. Radius shrinks by φ per quarter turn.',
  Baseline: 'Place lines at offset + index × spacing. Accent marks minor lines.',
  'Page canon': 'Nine-part page canon. Mirror horizontally for a facing page.',
  Thirds: 'Divide each side into three equal parts. Place subjects near crossings.',
  Trim: 'Outer bleed box and an inset trim line. Set margins to zero for full bleed.'
};
let thumbs = {},
  goals = {
    Wordmark: 'Auto fit|Icon left|Stacked|Type only',
    Logo: 'Polygon|Golden circles|Isometric|Vesica piscis',
    Poster: 'Hierarchical|Axial|Modular',
    Banner: 'Thirds|Columns|Phi',
    Thumbnail: 'Thirds|Diagonals',
    Social: 'Modular|Polar',
    Editorial: 'Columns|Page canon|Baseline',
    Typography: 'Type metrics|Baseline',
    Packaging: 'Trim|Modular',
    Interface: '8 point|Columns|Icon'
  };
$('cat').innerHTML = opt(['Layout', ...Object.keys(groups).filter(n => n !== 'Layout'), 'All grids', 'Favorites', 'Recent', 'Recommended']);

function library() {
  let cat = $('cat').value,
    q = $('search').value.toLowerCase(),
    goal = $('goal')?.value || 'Logo';
  let structure = $('structure')?.value || 'Automatic';
  let recommendation = {
    Symmetric: 'Bilateral',
    Directional: 'Axial',
    Organic: 'Golden spiral',
    Structured: 'Modular'
  }[structure];
  let arr = q || cat === 'All grids' ? names : cat === 'Favorites' ? prefs.favs : cat === 'Recent' ? prefs.recent : cat === 'Recommended' ? [...new Set([Math.min(state.W, state.H) < 128 ? 'Icon' : state.W > state.H * 1.5 ? 'Columns' : state.W === state.H ? 'Square' : 'Modular', ...(recommendation ? [recommendation] : []), ...goals[goal].split('|')])] : groups[cat].split('|');
  arr = arr.filter(n => (n + ' ' + aliases(n) + ' ' + category(n) + ' ' + ({
    Phi: 'golden ratio',
    Thirds: 'rule of thirds',
    Cross: 'quadrant center',
    Polar: 'radial',
    Columns: 'asymmetric responsive',
    'Page canon': 'van de graaf tschichold'
  }[n] || '')).toLowerCase().includes(q.replace(/ grid$/, '')));
  $('purpose').innerHTML = cat === 'Recommended' ? '<select id=goal aria-label=Purpose>' + opt(Object.keys(goals), goal) + '</select><select aria-label=Structure id=structure>' + opt(['Automatic', 'Symmetric', 'Directional', 'Organic', 'Structured'], structure) + '</select><p>' + arr[0] + ' suits this ' + (Math.min(state.W, state.H) < 128 ? 'small' : state.W > state.H * 1.5 ? 'wide' : state.W === state.H ? 'square' : 'rectangular') + ' canvas. ' + (recommendation ? recommendation + ' gives a ' + structure.toLowerCase() + ' structure. ' : '') + 'Other picks suit ' + goal.toLowerCase() + '.</p>' : '';
  if ($('goal')) $('structure').onchange = $('goal').onchange = library;
  $('total').textContent = arr.length + ' grids';
  $('cards').innerHTML = arr.map(n => {
    if (!thumbs[n]) {
      let p = {
        ...defaults(n),
        vGuides: '25,75',
        hGuides: '35',
        weight: n === 'Pixel' ? .45 : 1.65,
        step: 12,
        gap: 4,
        gy: 4,
        cols: 4,
        rows: 3,
        color: 'currentColor',
        accent: 'currentColor',
        rays: 12,
        rings: 4
      };
      thumbs[n] = '<svg viewBox="0 0 100 70">' + render(p, 100, 70, 'T' + names.indexOf(n)) + '</svg>';
    }
    return '<button class="card ' + (n === active().name ? 'chosen' : '') + '" data-name="' + n + '" title="' + category(n) + ' · ' + methods[n] + ' · ' + variants(n).map(a => a[0]).join(' / ') + ' · ' + guide[category(n)] + '">' + thumbs[n] + n + '</button>';
  }).join('') || '<p>No matching grids.</p>';
  $('fav').style.color = prefs.favs.includes(active().name) ? '#ef7397' : '';
}
$('search').oninput = library;
$('cat').onchange = () => {
  $('search').value = '';
  library();
};
bind('fav', 'Favorite current grid', () => {
  let n = active().name;
  prefs.favs = prefs.favs.includes(n) ? prefs.favs.filter(a => a !== n) : [n, ...prefs.favs];
  library();
  persist();
});
bind('recent', 'Recently selected', () => {
  $('cat').value = 'Recent';
  $('cat').onchange();
});
const look = 'color accent weight opacity style dash space'.split(' ');

function pick(obj, keys) {
  return Object.fromEntries(keys.map(k => [k, obj[k]]));
}
const boundary = Object.keys(defaults()).slice(12, Object.keys(defaults()).indexOf('cols')).concat(['frame', 'frameColor', 'frameWidth']);
$('cards').onclick = e => {
  let n = e.target.closest('button')?.dataset.name;
  if (!n) return;
  change(() => {
    let p = active();
    state.list[state.i] = {
      ...defaults(n),
      ...pick(p, [...look, ...boundary]),
      ...(['Manual guides', 'YouTube safe', 'Page canon', 'Trim'].includes(p.name) && p.margin === 0 ? {
        margin: 5,
        percent: true
      } : {}),
      ...(['Manual guides', 'YouTube safe', 'Page canon', 'Trim'].includes(n) ? {
        margin: 0,
        linked: true,
        padding: 0,
        inset: 0,
        border: false
      } : {})
    };
    if (isBrand(n) && isBrand(p.name)) {
      active().brand = clone(p.brand);
      if (n === 'Stacked' || n === 'Auto fit') active().brand.shift = 0;
    }
    if (isBrand(n)) brandMeasure(active().brand);
    if (n === 'Pixel') {
      active().weight = .5;
      active().opacity = 25;
    } else if (p.name === 'Pixel' && p.weight === .5) {
      active().weight = 2;
      if (p.opacity === 25) active().opacity = 100;
    }
    if (n === 'Custom geometry') active().shapes = '2,' + [.15 * state.W, .15 * state.H, .6 * state.W, .6 * state.H].map(Math.round).join(',') + ';3,' + [.45 * state.W, .45 * state.H, .3 * Math.min(state.W, state.H), 0].map(Math.round).join(',');
    if (n === 'Manual guides') {
      active().vGuides = String(state.W / 2);
      active().hGuides = String(state.H / 2);
    }
    if (Math.min(state.W, state.H) < 160) Object.assign(active(), {
      gap: 0,
      gy: 0
    });
    prefs.recent = [n, ...prefs.recent.filter(a => a !== n)].slice(0, 12);
    layerTab = false;
    hidden = false;
    document.body.classList.add('edit');
    $('right').scrollTop = 0;
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $('drawing').animate([{
    opacity: .25
  }, {
    opacity: 1
  }], {
    duration: 180
  });
};
$('edit').onclick = () => {
  layerTab = false;
  panel();
};
$('layers').onclick = () => {
  layerTab = true;
  panel();
};
