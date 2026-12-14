let opened = new Set(['Geometry', 'Appearance']);
const bounds = {},
  styles = ['Solid', 'Dashed', 'Dotted'];

function panel() {
  let P = $('panel'),
    p = active(),
    N = p.name;
  stage.ondrop = null;
  stage.ondragover = null;
  $('layers').textContent = 'Layers · ' + state.list.length;
  $('layers').className = layerTab ? 'on' : '';
  $('edit').className = layerTab ? '' : 'on';
  if (layerTab) {
    P.innerHTML = '<section><h2>Grid layers</h2><small>Select a layer, then choose a library grid to replace it. Last layer draws on top.</small>' + state.list.map((a, i) => '<div class="row actions"><button data-select="' + i + '" class="grow ' + (i === state.i ? 'on' : '') + '">' + (i + 1) + ' · ' + a.name + '</button><button data-show="' + i + '">' + (a.visible ? 'Hide' : 'Show') + '</button></div>').join('') + '<div class=actions><button id=add>Add layer</button><button id=dup>Duplicate</button><button id=del>Delete</button><button id=down>Move up</button><button id=up>Move down</button></div></section>';
    P.querySelectorAll('[data-select]').forEach(el => el.onclick = () => {
      state.i = +el.dataset.select;
      refresh();
    });
    P.querySelectorAll('[data-show]').forEach(el => el.onclick = () => change(() => {
      let a = state.list[+el.dataset.show];
      a.visible = !a.visible;
    }));
    for (let id of ['add', 'dup']) {
      $(id).disabled = state.list.length >= 10;
      $(id).onclick = () => change(() => {
        state.list.push(id === 'add' ? defaults('Thirds') : clone(p));
        state.i = state.list.length - 1;
      });
    }
    $('del').disabled = state.list.length === 1;
    $('del').onclick = () => change(() => {
      state.list.splice(state.i, 1);
      state.i = Math.max(0, state.i - 1);
    });
    for (let id of ['up', 'down']) {
      let i = state.i + (id === 'up' ? 1 : -1);
      $(id).disabled = !state.list[i];
      $(id).onclick = () => change(() => {
        state.list[state.i] = state.list[i];
        state.list[i] = p;
        state.i = i;
      });
    }
    return;
  }
  function field(key, label, min = 0, max = 32768, step = 1) {
    let v = p[key],
      d = ' data-k="' + key + '" aria-label="' + label + '" ',
      html = '';
    bounds[key] = [min, max, step];
    if (Array.isArray(min)) html = '<select ' + d + '>' + opt(min, v) + '</select>';else if (typeof v === 'boolean') html = '<input type=checkbox ' + d + (v ? 'checked' : '') + '>';else if (typeof v === 'string') html = (v.startsWith('#') ? '<input type=color ' + d + ' value="' + v + '">' : '') + '<input type=text ' + d + ' value="' + v + '" placeholder="' + (key === 'hidden' ? '1,3,5' : key === 'ratios' ? '1,2,1' : 'HEX / RGB / HSL') + '">';else {
      let attr = d + ' min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '"';
      html = (max <= 1000 ? '<input type=range ' + attr + '>' : '') + '<input type=number ' + attr + '>';
    }
    return '<label><span>' + label + '</span>' + html + '</label>';
  }
  let F = field,
    sec = (title, body) => '<details ' + (opened.has(title) ? 'open' : '') + '><summary>' + title + '</summary><div>' + body + '</div></details>';
  let geo = '',
    cols = F('cols', 'Columns', 1, 64),
    rows = F('rows', 'Rows', 1, 64),
    gx = F('gap', 'Gutter X', 0, 500),
    gy = F('gy', 'Gutter Y', 0, 500),
    step = F('step', 'Spacing', 1, 1000),
    angle = F('angle', 'Angle °', -180, 180),
    count = F('count', 'Count · 0 auto', 0, 10000),
    rad = F('radius', 'Radius · 0 auto'),
    len = F('length', 'Length · 0 auto'),
    rings = F('rings', 'Rings', 1, 100);
  if (/^(Columns|Rows|Modular|Compound|Golden columns|Fibonacci columns)$/.test(N)) {
    geo = (N === 'Rows' ? '' : cols) + (N === 'Rows' || N === 'Compound' || N === 'Modular' ? rows : '') + (N === 'Rows' ? '' : gx) + (/Rows|Modular/.test(N) ? gy : '') + F('mode', 'Display', ['Blocks', 'Lines']) + F('align', 'Alignment', ['Start', 'Center', 'End']) + (N === 'Modular' ? F('square', 'Square modules') : '') + (N === 'Rows' ? '' : F('cell', 'Width · 0 auto')) + (/Rows|Modular/.test(N) ? F('height', 'Height · 0 auto') : '') + (/Columns|Modular|Compound/.test(N) ? F('ratios', 'Weights') : '');
  } else if (N.includes('hierarchy') || N === 'Hierarchical') geo = F('base', 'Starter', ['Feature', 'Cover', 'Blank']) + F('focal', 'Feature %', 1, 99) + rows + gx + gy + '<div id=blocks></div>';else if (/Baseline|Type metrics/.test(N)) geo = F('align', 'Vertical', ['Start', 'Center', 'End']) + step + F('offset', 'Offset') + count + F('major', 'Major every', 1, 64) + (N === 'Baseline' ? '' : F('cap', 'Cap %') + F('mid', 'X-height %') + F('desc', 'Descender %'));else if (N === 'Axial') geo = angle + F('cols', 'Crossbars', 1, 64) + step + len + F('marks', 'Positions');else if (['Diagonal', 'Diagonal mesh'].includes(N)) geo = angle + step + gx + count + (N === 'Diagonal mesh' ? F('reverseCount', 'Cross count', 0, 10000) : '');else if (/Radial|Polar|Rings/.test(N)) geo = (N === 'Rings' ? '' : F('rays', 'Spokes', 1, 360) + len) + (N === 'Radial' ? '' : rings + rad + F('equalArc', 'Ring step · 0 auto') + F('ratio', 'Golden spacing')) + F('min', 'Inner radius') + F('start', 'Start °', -360, 360) + F('sweep', 'Sweep °', 1, 360);else if (N.endsWith('spiral')) geo = F('depth', 'Depth', N === 'Fibonacci spiral' ? 2 : 1, 24) + F('fit', 'Fit', ['Contain', 'Cover']) + F('boxes', 'Squares') + F('curve', 'Spiral');else if (/Square|Isometric|Triangular|Diamond|Hexagonal|lattice|Trim/.test(N)) geo = step;else if (N === 'Polygon') geo = F('sides', 'Sides', 3, 100) + rad;else if (N.includes('circles')) geo = rings + rad;else if (/Perspective|points/.test(N)) geo = F('cols', 'Divisions', 1, 64);
  if (['Swiss modules', 'Responsive', 'Margin & gutter'].includes(N)) geo = (N === 'Responsive' ? '' : cols) + gx + (N === 'Swiss modules' ? rows + gy + F('baselines', 'Show baselines') + (p.baselines ? step : '') : '');
  if (N === 'Letterform' || N === 'Optical') geo = (N === 'Letterform' ? cols : F('offset', 'Overshoot')) + F('cap', 'Cap %', 1, 80) + F('mid', 'X-height %', 1, 79) + F('desc', 'Descender %', 0, 20);
  if (isBrand(N)) geo = '<div id=brand></div>';
  if (N === 'Poster bands') geo = F('focal', 'Hero %', 1, 99) + cols + gx + gy;
  if (['Tri-fold', 'Z-fold', 'Gatefold'].includes(N)) geo = (N === 'Tri-fold' ? F('fold', 'Tuck px') : '') + gx;
  if (N === 'Dilatational') geo = rings + rad + F('start', 'Start', -360, 360) + F('sweep', 'Sweep', 1, 360);
  if (N === 'Transitional') geo = rows + step;
  if (N === 'Vanishing type') geo = rows + F('focal', 'End %', 1, 99) + F('y', 'Origin %', 0, 100);
  if (N === 'Oblique lattice') geo = angle + F('slope', 'Angle B', 1, 179) + step;
  if (N === 'Cartesian') geo = step;
  if (N === 'Axonometric') geo = angle + F('slope', 'Second °', 1, 89) + step;
  if (N === 'Rosette') geo = F('rays', 'Petals', 2, 64) + rad;
  if (N === 'Flower of life') geo = F('level', 'Shells', 1, 12);
  if (N === 'Custom geometry') geo = F('shapes', 'Shapes') + '<div id=shapeEdit></div>';
  if (N === 'Manual guides') geo = F('vGuides', 'Vertical px') + F('hGuides', 'Horizontal px') + F('snap', 'Snap') + '<div id=guides></div>';
  if (origin(N)) geo += F('snap', 'Snap to edges & center') + F('x', 'Origin X %', -100, 200) + (N === 'Bilateral' ? '' : F('y', 'Origin Y %', -100, 200));
  let line = F('color', 'Line color') + F('weight', 'Width px', .1, 30, .1) + F('opacity', 'Opacity %', 0, 100) + F('style', 'Stroke', styles) + F('accent', 'Secondary') + (p.style !== 'Solid' ? F('dash', 'Dash', 1, 100) + F('space', 'Space', 1, 100) : '');
  let margins = F('linked', 'Link all') + F('percent', 'Use percentages') + F('margin', p.linked ? 'All sides' : 'Top', 0, p.percent ? 49 : 32768, .1) + (p.linked ? '' : F('left', 'Left', 0, p.percent ? 99 : 32768, .1) + F('right', 'Right', 0, p.percent ? 99 : 32768, .1) + F('bottom', 'Bottom', 0, p.percent ? 99 : 32768, .1)) + F('clip', 'Clip grid') + F('padding', 'Grid inset px') + F('border', 'Show border') + (p.border ? F('stroke', 'Border px', .1, 60, .1) + F('edge', 'Border color') + F('edgeOpacity', 'Opacity %', 0, 100) + F('edgeStyle', 'Style', styles) + F('inset', 'Border inset') + F('nested', 'Borders', 1, 12) : '') + F('round', 'Corner radius') + F('frame', 'Outer frame') + (p.frame ? F('frameWidth', 'Frame px', .1, 30, .1) + F('frameColor', 'Frame color') : '') + '<div class=actions><button id=rm>Reset boundaries</button></div>';
  P.innerHTML = '<section><h2>' + N + '<span class=grow></span><button id=reset>Reset</button></h2><small>' + (tips[N] || methods[N]) + '</small></section>' + (geo ? sec('Geometry', geo) : '') + sec('Appearance', line + '<div class=actions><button id=rl>Reset style</button><button id=sl>Save style</button></div>' + (prefs.looks.length ? '<label>Styles<select id=looks>' + opt(['Choose', ...prefs.looks.map(a => a.color + ' / ' + a.weight)]) + '</select></label>' : '')) + sec('Margins & border', margins) + sec('Construction notes', '<p>' + methods[N] + '</p><p>' + guide[category(N)] + '</p><p>Rotation keeps proportions and may crop the edges. Use the margin and clipping controls to adjust the visible region.</p>') + sec('Safe area', F('safe', 'Enable safe area') + F('showSafe', 'Show outline') + F('crop', 'Clip to safe area') + F('shade', 'Shade outside') + F('safeW', 'Width %', .1, 100, .1) + F('safeH', 'Height %', .1, 100, .1) + F('safePixelsW', 'Width px · 0 auto') + F('safePixelsH', 'Height px · 0 auto') + F('safeColor', 'Outline')) + sec('Transform & visibility', F('rotation', 'Rotation °', -360, 360) + F('flipX', 'Flip horizontal') + F('flipY', 'Flip vertical') + F('primary', 'Primary paths') + F('secondary', 'Secondary paths') + F('hidden', 'Hide IDs') + '<p>Comma-separated element numbers, starting at 1 in drawing order.</p>');
  mountExtras(p);
  extraControls();
  if (isBrand(N)) brandPanel(p);
  P.querySelectorAll('details').forEach(el => el.ontoggle = () => {
    if (el.isConnected) el.open ? opened.add(el.firstChild.textContent) : opened.delete(el.firstChild.textContent);
  });
  $('reset').onclick = () => change(() => {
    state.list[state.i] = defaults(N);
    if (isBrand(N)) brandMeasure(active().brand);
  });
  $('rm').onclick = () => change(() => Object.assign(p, pick(defaults(N), boundary)));
  $('rl').onclick = () => change(() => Object.assign(p, pick(defaults(N), look)));
  $('sl').onclick = () => {
    prefs.looks = [pick(p, look), ...prefs.looks].slice(0, 30);
    persist();
    panel();
  };
  if ($('looks')) $('looks').onchange = e => {
    if (e.target.selectedIndex) change(() => Object.assign(p, prefs.looks[e.target.selectedIndex - 1]));
  };
  P.oninput = e => {
    let el = e.target,
      key = el.dataset.k;
    if (!key) return;
    let value = el.type === 'checkbox' ? el.checked : typeof p[key] === 'number' ? +el.value : el.value;
    if (typeof value === 'number' && (!el.value || !el.validity.valid)) {
      el.setCustomValidity('');
      $('error').textContent = 'Allowed range ' + el.min + ' to ' + el.max + ' in steps of ' + el.step;
      $('exportBtn').disabled = true;
      return;
    }
    if (typeof value === 'string' && el.type === 'text') {
      if (['ratios', 'hidden', 'marks', 'shapes', 'vGuides', 'hGuides'].includes(key)) {
        if (!/^[0-9., ;+-]{0,350}$/.test(value)) {
          el.value = p[key];
          return;
        }
      } else {
        if (!CSS.supports('color', value) || !/^#|^rgb\(|^hsl\(/i.test(value)) return;
        let ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = value;
        value = ctx.fillStyle;
        if (!/^#[a-f0-9]{6}$/i.test(value)) return;
      }
    }
    remember(key);
    p[key] = value;
    if (key === 'linked' && !value) p.left = p.right = p.bottom = p.margin;
    if (key === 'percent') {
      for (let side of ['margin', 'left', 'right', 'bottom']) {
        let dimension = ['left', 'right'].includes(side) ? state.W : state.H;
        p[side] = Math.round(10 * (value ? p[side] * 100 / dimension : p[side] * dimension / 100)) / 10;
      }
    }
    if (key === 'base') p.ops = '';
    P.querySelectorAll('[data-k="' + key + '"]').forEach(a => {
      if (a !== el) a.value = value;
    });
    schedule();
    persist();
    if (['linked', 'percent', 'border', 'style', 'frame', 'base', 'baselines'].includes(key)) panel();
  };
  P.onchange = e => {
    let a = e.target;
    if (a.dataset.k) {
      a.value = p[a.dataset.k];
      last = '';
      draw();
    }
  };
}

function refresh() {
  for (let k of ['W', 'H']) $(k).value = state[k];
  bind('lock', 'Lock aspect ratio', () => change(() => state.lock = !state.lock), state.lock ? 'lock' : 'unlock');
  document.body.classList.toggle('light', prefs.light);
  panel();
  library();
  draw();
  persist();
}
