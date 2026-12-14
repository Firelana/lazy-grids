function mountExtras(p) {
  let n = p.name;
  const target = $('panel').querySelector('section'),
    src = sources[n] || sources[category(n)];
  target.insertAdjacentHTML('beforeend', '<div class=actions><button id=example>View example</button><button id=variant>Variations</button></div>');
  $('example').onclick = () => showExample(n);
  $('variant').onclick = () => {
    let choices = variants(n);
    dialog('Variations', choices.map(([label], i) => '<button class=variant data-v="' + i + '">' + label + '</button>').join('') + '<p>Applies a starting arrangement to this layer.</p>');
    modal.querySelectorAll('[data-v]').forEach(btn => btn.onclick = () => {
      modal.close();
      change(() => {
        Object.assign(p, choices[btn.dataset.v][1]);
        if (p.base) p.ops = '';
      });
    });
  };
  for (let el of $('panel').querySelectorAll('details')) if (el.firstChild.textContent === 'Construction notes') el.lastChild.insertAdjacentHTML('beforeend', '<p>Related reading · <a target=_blank rel=noopener href="' + src[1] + '">' + src[0] + '</a></p>');
  if ($('blocks')) {
    $('blocks').innerHTML = '<p>Block numbers appear on the preview. Merge neighbors that share a full edge.</p><label>Block<input id=bid type=number min=1 value=1></label><label>Split %<input type=number id=portion value=50 min=1 max=99></label><div class=actions><button id=vertical>Split ↔</button><button id=horizontal>Split ↕</button></div><label>Neighbor<input id=neighbor type=number value=2 min=1></label><div class=actions><button id=join>Merge</button><button id=clean>Reset splits</button></div>';
    ['vertical', 'horizontal', 'join'].forEach((id, i) => $(id).onclick = () => {
      let op = [$('bid').value, i, i === 2 ? $('neighbor').value : $('portion').value].join(','),
        ops = [p.ops, op].filter(Boolean).join(';');
      try {
        check(ops.length <= 350, 'Block operation limit reached.');
        svg(state.W, state.H, [{
          ...p,
          visible: true,
          ops
        }]);
        change(() => p.ops = ops);
      } catch (e) {
        $('error').textContent = e.message;
      }
    });
    $('clean').onclick = () => change(() => p.ops = '');
  }
  if ($('guides')) {
    $('guides').innerHTML = '<p>Drag the circular handles. Alt disables snapping.</p><div class=actions><button id=va>+ Vertical</button><button id=ha>+ Horizontal</button><button id=clearG>Clear</button></div>';
    for (let [id, key] of [['va', 'vGuides'], ['ha', 'hGuides']]) $(id).onclick = () => change(() => {
      let q = area(p, state.W, state.H),
        size = (id === 'va' ? q.w : q.h) - 2 * q.d;
      let values = p[key] ? p[key].split(',') : [];
      let val = Math.round(size / (values.length + 2) * 100) / 100;
      while (values.includes(String(val)) && val > 0) val = Math.max(0, val - 1);
      let list = [...values, val].join(',');
      if (list.length <= 350) p[key] = list;
    });
    $('clearG').onclick = () => change(() => {
      p.vGuides = '';
      p.hGuides = '';
    });
  }
  if ($('shapeEdit')) {
    $('shapeEdit').innerHTML = '<label>Shape<select id=primitive>' + opt(['Line', 'Box', 'Circle']) + '</select></label>' + ['X', 'Y', 'X₂ / W / R', 'Y₂ / H'].map((v, i) => '<label>' + v + '<input type=number id=s' + i + ' value="' + [10, 10, 100, 100][i] + '"></label>').join('') + '<div class=actions><button id=append>Add</button><button id=replace>Replace all</button></div>';
    for (let id of ['append', 'replace']) $(id).onclick = () => {
      let row = [$('primitive').selectedIndex + 1, ...[0, 1, 2, 3].map(i => +$('s' + i).value)].join(','),
        data = id === 'append' ? p.shapes + ';' + row : row;
      if (data.length <= 350) change(() => p.shapes = data);
    };
  }
}

function extrasDraw(p, W, H, scale) {
  let node = $('handles');
  if (!node) {
    node = document.createElement('div');
    node.id = 'handles';
    paper.append(node);
  }
  if (!guideDrag) node.replaceChildren();
  if (!p.visible || hidden || guideDrag) return;
  let q = area(p, W, H),
    w = q.w - 2 * q.d,
    h = q.h - 2 * q.d,
    a = p.rotation * Math.PI / 180,
    c = Math.cos(a),
    s = Math.sin(a);
  function place(el, x, y) {
    let u = (x - w / 2) * (p.flipX ? -1 : 1),
      v = (y - h / 2) * (p.flipY ? -1 : 1);
    el.style.left = (q.x + q.w / 2 + c * u - s * v) * scale + 'px';
    el.style.top = (q.y + q.h / 2 + s * u + c * v) * scale + 'px';
    node.append(el);
  }
  if (['Hierarchical', 'Diagonal hierarchy'].includes(p.name)) layout(p, w, h).forEach(([x, y, u, v], i) => {
    let el = document.createElement('button');
    el.className = 'handle num';
    el.textContent = i + 1;
    el.title = 'Select block ' + (i + 1);
    place(el, x + u / 2, y + v / 2);
    el.onclick = () => {
      layerTab = false;
      panel();
      $('bid').value = i + 1;
      $('bid').closest('details').open = true;
      $('bid').focus();
    };
  });
  if (p.name === 'Axial') {
    let el = document.createElement('button'),
      t = p.angle * Math.PI / 180,
      r = Math.min(w, h) * .32;
    el.className = 'handle';
    el.title = 'Rotate axis';
    el.textContent = '↻';
    place(el, w * p.x / 100 + r * Math.cos(t), h * p.y / 100 + r * Math.sin(t));
    el.onpointerdown = e => begin(e, el, 'angle', 0);
  }
  if (p.name === 'Manual guides') for (let key of ['vGuides', 'hGuides']) if (p[key]) p[key].split(',').forEach((v, i) => {
    let el = document.createElement('button');
    el.className = 'handle';
    el.title = 'Move guide · Delete to remove';
    el.textContent = key === 'vGuides' ? '↔' : '↕';
    place(el, key === 'vGuides' ? +v : w * .07, key === 'hGuides' ? +v : h * .07);
    el.onpointerdown = e => begin(e, el, key, i);
    el.onkeydown = e => {
      if (e.key === 'Delete') change(() => p[key] = p[key].split(',').filter((_, j) => i !== j).join(','));
    };
  });
  function begin(e, el, key, i) {
    e.stopPropagation();
    remember();
    guideDrag = true;
    el.setPointerCapture(e.pointerId);
    el.onpointermove = ev => {
      let b = paper.getBoundingClientRect(),
        dx = (ev.clientX - b.left) / scale - q.x - q.w / 2,
        dy = (ev.clientY - b.top) / scale - q.y - q.h / 2;
      let x = w / 2 + (dx * c + dy * s) * (p.flipX ? -1 : 1),
        y = h / 2 + (dy * c - dx * s) * (p.flipY ? -1 : 1);
      if (key === 'angle') p.angle = Math.round(Math.atan2(y - h * p.y / 100, x - w * p.x / 100) * 180 / Math.PI);else {
        let vertical = key === 'vGuides',
          max = vertical ? w : h,
          val = Math.max(0, Math.min(max, vertical ? x : y)),
          list = p[key].split(',');
        if (p.snap && !ev.altKey) {
          let points = [0, max / 2, max];
          for (let l of state.list) if (l.visible && l !== p && l.rotation === 0 && p.rotation === 0) {
            let box = area(l, W, H),
              start = (vertical ? box.x - q.x : box.y - q.y) + box.d - q.d,
              span = (vertical ? box.w : box.h) - 2 * box.d;
            points.push(start, start + span / 2, start + span);
            if (['Modular', 'Columns', 'Rows'].includes(l.name) && !l.ratios && !l.square && !l.cell && !l.height) {
              let m = vertical ? l.name === 'Rows' ? 1 : l.cols : l.name === 'Columns' ? 1 : l.rows;
              for (let [pos, size] of tracks(m, span, vertical ? l.gap : l.gy, 0, Array(m).fill(1), 'Start')) points.push(start + pos, start + pos + size);
            }
          }
          let nearest = points.filter(t => t >= 0 && t <= max).sort((a, b) => Math.abs(a - val) - Math.abs(b - val))[0];
          if (Math.abs(nearest - val) * scale < 8) val = nearest;
        }
        list[i] = Math.min(max, Math.round(val * 1000) / 1000);
        p[key] = list.join(',');
      }
      el.style.left = ev.clientX - b.left + 'px';
      el.style.top = ev.clientY - b.top + 'px';
      schedule();
    };
    el.onlostpointercapture = () => {
      guideDrag = false;
      el.onpointermove = null;
      panel();
      draw();
      persist();
    };
  }
}
let guideDrag = false;
