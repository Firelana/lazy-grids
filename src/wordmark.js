const logoStore = new Map(),
  fonts = ['Arial', 'Georgia', 'Trebuchet MS', 'Verdana', 'Times New Roman', 'Courier New', 'Segoe UI'];
const sampleLogo = '<path fill="currentColor" d="M0 50 50 0H100L50 50H100L50 100H0L50 50Z"/>';

function validateBrand(b) {
  check(b && typeof b === 'object', 'Invalid wordmark');
  for (let [key, v] of Object.entries(brandDefaults())) {
    let t = b[key];
    check(typeof t === typeof v, 'Invalid logo parameter');
    if (typeof t === 'number') check(Number.isFinite(t) && Math.abs(t) <= 32768, 'Invalid size');
  }
  check(fonts.includes(b.font) && /^#[a-f0-9]{6}$/i.test(b.ink) && b.word.length <= 100 && b.word.trim() && b.iconSize >= 0 && b.aspect > 0 && b.ratio > 0 && b.em > 0 && b.height >= 0 && b.manual >= 0 && b.space >= 0 && b.clear >= 0 && /^([a-zA-Z0-9-]+)$/.test(b.logo), 'Invalid wordmark settings');
}
const ctxBrand = document.createElement('canvas').getContext('2d');

function brandMeasure(b) {
  let c = ctxBrand;
  c.font = (b.bold ? '700 ' : '400 ') + '200px "' + b.font + '"';
  c.letterSpacing = b.tracking * 2 + 'px';
  let m = c.measureText(b.word.trim() || 'Solvo'),
    h = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  b.ratio = Math.max(.01, (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / h);
  b.em = 200 / h;
  b.rise = m.actualBoundingBoxAscent / h;
  b.lower = c.measureText('x').actualBoundingBoxAscent / h;
  b.capSize = c.measureText('H').actualBoundingBoxAscent / h;
  return m;
}

function brandPreview(p, W, H) {
  if (!isBrand(p.name) || !p.visible) return;
  let b = p.brand,
    rect = area(p, W, H),
    w = rect.w - 2 * rect.d,
    h = rect.h - 2 * rect.d;
  let q = lockup(p, w, h),
    {
      x,
      y,
      L,
      H: lh,
      tx,
      ty,
      T,
      B,
      G,
      P
    } = q;
  let round = v => Math.round(v * 10) / 10;
  if ($('advice')) {
    $('advice').textContent = q.selected + '  ·  ' + round(T) + ' px text height';
    $('specs').textContent = (q.solo ? '' : 'Logo ' + round(L) + ' × ' + round(lh) + ' px   ·   Gap ' + round(G) + ' px\n') + 'Text starts at X ' + round(tx + rect.x + rect.d) + ' / Y ' + round(ty + rect.y + rect.d) + '\nText width ' + round(B) + ' px   ·   Font ' + round(T * b.em) + ' px\nClear space ' + round(P) + ' px   ·   Baseline ' + round(ty + T * b.rise + rect.y + rect.d) + ' px';
    $('reason').textContent = (p.rotation || p.flipX || p.flipY ? 'Coordinates before transforms. ' : '') + (q.solo ? 'Measured from the visible letters.' : p.name === 'Auto fit' ? q.stacked ? 'Stacking gives the name more room.' : 'Side by side keeps the word readable without wasting height.' : 'Auto suggestion · ' + q.recommend) + ' Sizes are starting points.';
  }
  if (!b.show) return;
  let g = $('drawing').querySelector('g[transform]');
  if (!g) return;
  let ns = 'http://www.w3.org/2000/svg',
    art = document.createElementNS(ns, 'g');
  art.setAttribute('color', b.ink);
  g.prepend(art);
  function make(tag, attrs) {
    let el = document.createElementNS(ns, tag);
    for (let [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    art.append(el);
    return el;
  }
  if (!q.solo) {
    let source = logoStore.get(b.logo);
    if (source) make('image', {
      x,
      y,
      width: L,
      height: lh,
      href: source.url
    });else if (b.logo === 'sample') make('g', {
      transform: 'translate(' + x + ' ' + y + ') scale(' + L / 100 + ' ' + lh / 100 + ')'
    }).innerHTML = sampleLogo;
  }
  let text = make('text', {
    x: 0,
    y: 0,
    'font-size': 200,
    'font-family': b.font,
    'font-weight': b.bold ? 700 : 400,
    'letter-spacing': b.tracking * 2,
    fill: b.ink
  });
  text.textContent = b.word.trim() || 'Solvo';
  let copy = {
      ...b
    },
    m = brandMeasure(copy),
    s = T * copy.em / 200;
  text.setAttribute('transform', 'translate(' + (tx + m.actualBoundingBoxLeft * s) + ' ' + (ty + m.actualBoundingBoxAscent * s) + ') scale(' + s + ')');
}

async function cropLogo(file, mode) {
  check(file && file.size <= 16000000, 'Select a logo up to 16 MB.');
  let image = new Image(),
    url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  let scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight)),
    c = document.createElement('canvas');
  let w = c.width = Math.max(1, Math.round(image.naturalWidth * scale)),
    h = c.height = Math.max(1, Math.round(image.naturalHeight * scale));
  let g = c.getContext('2d');
  g.drawImage(image, 0, 0, w, h);
  let raw = g.getImageData(0, 0, w, h),
    d = raw.data,
    x0 = w,
    y0 = h,
    x1 = -1,
    y1 = -1;
  // Only infer a flat background when all four corners agree.
  let bg = mode === 'Corner color' || mode === 'Auto' && d[3] > 248 && [w - 1, w * h - 1, w * (h - 1)].every(i => [0, 1, 2, 3].every(k => Math.abs(d[4 * i + k] - d[k]) < 10));
  let base = d.slice(0, 3);
  for (let i = 0; i < w * h; i++) {
    let j = i * 4;
    if (bg && Math.max(...[0, 1, 2].map(k => Math.abs(d[j + k] - base[k]))) <= 18) d[j + 3] = 0;
    if (d[j + 3] < 16 && mode !== 'Full image') continue;
    let x = i % w,
      y = Math.floor(i / w);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  check(x1 >= x0 && y1 >= y0, 'No visible logo. Try Full image.');
  g.putImageData(raw, 0, 0);
  let cut = document.createElement('canvas');
  cut.width = x1 - x0 + 1;
  cut.height = y1 - y0 + 1;
  cut.getContext('2d').drawImage(c, -x0, -y0);
  return {
    url: cut.toDataURL(),
    w: cut.width,
    h: cut.height,
    mode: bg ? 'Corner color' : mode === 'Full image' ? mode : 'Alpha'
  };
}
let recentLogo;

function brandPanel(p) {
  let b = p.brand,
    root = $('brand');
  root.closest('details').open = true;
  let logo = logoStore.get(b.logo);
  root.innerHTML = '<button id=importIcon class=cta>Upload logo</button> <button id=demoLogo>Sample</button><input hidden id=logoFile type=file accept="image/png,image/svg+xml,image/jpeg,image/webp"><p id=logoInfo></p><label>Crop<select id=trimLogo>' + opt(['Auto', 'Alpha', 'Corner color', 'Full image'], recentLogo?.mode || 'Auto') + '</select></label><label>Name<input id=word maxlength=100 type=text></label><label>Typeface<select id=face>' + opt(fonts, b.font) + '</select></label><div class="row actions"><label>Bold<input id=bold type=checkbox></label><label>Ink<input type=color id=ink></label></div><div id=metricsBox><b id=advice></b><div id=specs></div><small id=reason></small></div><div id=tune></div><p>0 uses automatic sizing. Tracking is a percentage of font size.</p><button id=autoSize class=variant>Reset sizing</button><p>Preview only. PNG and SVG contain guides. Reattach your logo after reopening.</p>';
  $('logoInfo').textContent = p.name === 'Type only' ? 'Type only hides the symbol.' : logo ? logo.w + ' × ' + logo.h + ' sampled pixels · ' + logo.mode : b.logo === 'sample' ? 'Sample symbol · drop a logo on the canvas' : 'Reattach logo to see its preview.';
  $('word').value = b.word;
  $('bold').checked = b.bold;
  $('ink').value = b.ink;
  function adjust(k, v) {
    remember('brand-' + k);
    b[k] = v;
    brandMeasure(b);
    schedule();
    persist();
  }
  for (let [id, k] of [['word', 'word'], ['bold', 'bold'], ['ink', 'ink'], ['face', 'font']]) $(id).oninput = e => adjust(k, id === 'bold' ? e.target.checked : e.target.value || 'Solvo');
  $('word').onblur = () => {
    if (!$('word').value.trim()) $('word').value = b.word = 'Solvo';
  };
  stage.ondragover = e => {
    if (active() === p) e.preventDefault();
  };
  stage.ondrop = e => {
    if (active() !== p) return;
    e.preventDefault();
    upload(e.dataTransfer.files[0], $('trimLogo').value);
  };
  $('importIcon').onclick = () => $('logoFile').click();
  async function upload(file, mode) {
    if (!file) return;
    try {
      $('logoInfo').textContent = 'Measuring visible edges…';
      let data = await cropLogo(file, mode);
      if (active() !== p) return;
      let id = 'logo-' + Date.now();
      logoStore.set(id, data);
      recentLogo = {
        file,
        mode
      };
      change(() => {
        b.logo = id;
        b.aspect = data.w / data.h;
        brandMeasure(b);
        if (p.name === 'Type only') p.name = 'Auto fit';
      });
    } catch (e) {
      if ($('logoInfo')) $('logoInfo').textContent = e.message;
    }
  }
  $('logoFile').onchange = e => upload(e.target.files[0], $('trimLogo').value);
  $('trimLogo').onchange = e => upload(recentLogo?.file, e.target.value);
  $('demoLogo').onclick = () => change(() => {
    b.logo = 'sample';
    b.aspect = 1;
  });
  let sliders = [['iconSize', 'Logo px', 0, 1200], ['manual', 'Text px', 0, 1200], ['space', 'Gap px', 0, 600], ['height', 'Height %', 0, 150], ['tracking', 'Tracking', -8, 40], ['clear', 'Clear %', 0, 100]];
  if (p.name !== 'Stacked' && p.name !== 'Auto fit') sliders.push(['shift', 'Y shift', -400, 400]);
  for (let [k, label, min, max] of sliders) {
    if (p.name === 'Type only' && ['space', 'height', 'iconSize'].includes(k)) continue;
    let wrap = document.createElement('label');
    wrap.innerHTML = '<span>' + label + '</span><input type=range aria-label="' + label + '" min="' + min + '" max="' + max + '"><input type=number aria-label="' + label + '" min="' + min + '" max="' + (k === 'manual' || k === 'space' || k === 'iconSize' ? 32768 : max) + '">';
    $('tune').append(wrap);
    for (let el of wrap.querySelectorAll('input')) {
      el.value = b[k];
      el.oninput = () => {
        if (el.value === '' || !el.validity.valid) return;
        adjust(k, +el.value);
        for (let a of wrap.querySelectorAll('input')) if (a !== el) a.value = el.value;
      };
      el.onchange = () => el.value = b[k];
    }
  }
  for (let [k, label] of [['show', 'Preview logo and type'], ['metrics', 'Cap, x-height and baseline'], ['outline', 'Clear space outline'], ['center', 'Center axes']]) {
    let el = document.createElement('label');
    el.innerHTML = label + '<input type=checkbox>';
    let cb = el.lastChild;
    cb.checked = b[k];
    cb.oninput = () => adjust(k, cb.checked);
    $('tune').append(el);
  }
  $('autoSize').onclick = () => change(() => {
    Object.assign(b, {
      iconSize: 0,
      manual: 0,
      space: 0,
      height: 0,
      clear: 22,
      shift: 0,
      tracking: 0
    });
    brandMeasure(b);
  });
}
$('openBrand').onclick = () => {
  $('cat').value = 'Wordmark';
  $('cat').onchange();
  $('cards').firstChild.click();
};
