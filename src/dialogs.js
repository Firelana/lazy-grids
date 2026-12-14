function dialog(title, html) {
  modal.innerHTML = '<h2>' + title + '<span class=grow></span><button id=close aria-label=Close>×</button></h2>' + html + '<p id=warn role=alert></p>';
  $('close').onclick = () => modal.close();
  if (!modal.open) modal.showModal();
}
const presets = {
  'Discord server banner': [960, 540],
  'Avatar / logo': [512, 512],
  'YouTube thumbnail': [3840, 2160],
  'YouTube banner': [2560, 1440],
  'Social post': [1080, 1350],
  'Instagram story · 9:16': [1080, 1920],
  'Square ad': [1080, 1080],
  'Wallpaper': [1920, 1080],
  'Poster': [3600, 5400],
  'Packaging': [2400, 1200],
  'Business card': [1050, 600],
  'A3 · 300 dpi': [3508, 4961],
  'A4 · 300 dpi': [2480, 3508],
  'A5 flyer · 300 dpi': [1748, 2480]
};
$('canvasBtn').onclick = () => {
  dialog('Canvas size', '<label>Preset<select id=preset>' + opt(['Custom', ...Object.keys(presets)]) + '</select></label><label>Width<input id=cw type=number value="' + state.W + '"></label><label>Height<input id=ch type=number value="' + state.H + '"></label><label>Aspect ratio<input id=ratioInput type=text placeholder="e.g. 16:9" style="width:110px"></label><label>Units<select id=unit>' + opt(['px', 'mm', 'cm', 'in']) + '</select></label><label>DPI<input id=dpi type=number value=300></label><div class=row><button id=apply class=cta>Apply size</button><button id=actual>100% view</button></div>');
  $('preset').onchange = e => {
    if (e.target.selectedIndex) {
      [$('cw').value, $('ch').value] = presets[e.target.value];
      $('unit').value = 'px';
    }
  };
  $('actual').onclick = () => {
    modal.close();
    z = 1;
    pan = [0, 0];
    draw();
  };
  $('apply').onclick = () => {
    let ratio = $('ratioInput').value.trim();
    if (ratio) {
      let pair = ratio.split(':').map(Number);
      if (pair.length !== 2 || !pair.every(v => v > 0 && Number.isFinite(v))) return $('warn').textContent = 'Use a ratio like 16:9.';
      $('ch').value = $('cw').value * pair[1] / pair[0];
    }
    let factor = $('unit').value === 'px' ? 1 : $('dpi').value / {
        mm: 25.4,
        cm: 2.54,
        in: 1
      }[$('unit').value],
      [W, H] = ['cw', 'ch'].map(k => Math.round($(k).value * factor));
    if (!(factor > 0 && W >= 1 && H >= 1 && W <= 32768 && H <= 32768)) return $('warn').textContent = 'Use 1 to 32,768 px per axis.';
    modal.close();
    change(() => {
      state.W = W;
      state.H = H;
      pan = [0, 0];
      z = 0;
    });
  };
};
bind('view', 'Preview settings', () => {
  dialog('Preview settings', ['light', 'checker', 'rulers', 'xy'].map((k, i) => '<label>' + ['Light interface', 'Transparency checker', 'Pixel rulers', 'Coordinates'][i] + '<input id="' + k + '" type=checkbox ' + (prefs[k] ? 'checked' : '') + '></label>').join('') + '<label>Paper color<input type=color id=bg value="' + prefs.bg + '"></label><div class=row><button id=white>White</button><button id=black>Dark</button><button id=remove>Clear artwork</button></div><p>Paper, artwork, handles and rulers stay out of exports.</p>');
  for (let k of ['light', 'checker', 'rulers', 'xy', 'bg']) $(k).oninput = e => {
    prefs[k] = k === 'bg' ? e.target.value : e.target.checked;
    $('coords').textContent = '';
    refresh();
  };
  for (let k of ['white', 'black']) $(k).onclick = () => {
    prefs.bg = k === 'white' ? '#ffffff' : '#121316';
    prefs.checker = false;
    refresh();
    modal.close();
  };
  $('remove').onclick = () => {
    URL.revokeObjectURL(artURL);
    $('art').hidden = true;
    $('art').removeAttribute('src');
    modal.close();
  };
});

function manage() {
  dialog('Local presets', '<input id=title placeholder="Preset name" maxlength=60 aria-label="Preset name"><div class=row><button id=create class=cta>Save copy</button><button id=load>Import JSON</button></div><div id=saved></div><div class=row><button id=start>Reset workspace</button></div>');
  $('create').onclick = () => {
    prefs.saved.push({
      name: $('title').value || 'Preset ' + (prefs.saved.length + 1),
      data: clone(state)
    });
    persist();
    manage();
  };
  $('load').onclick = () => $('json').click();
  $('start').onclick = () => {
    change(() => state = fresh());
    fit();
    modal.close();
  };
  prefs.saved.forEach((item, i) => {
    let div = document.createElement('div');
    div.className = 'row';
    for (let [name, fn] of [[item.name, () => {
      change(() => state = clone(item.data));
      fit();
      modal.close();
    }], ['Rename', () => {
      item.name = prompt('Preset name', item.name) || item.name;
      persist();
      manage();
    }], ['Delete', () => {
      prefs.saved.splice(i, 1);
      persist();
      manage();
    }]]) {
      let btn = document.createElement('button');
      btn.textContent = name;
      btn.onclick = fn;
      btn.style.maxWidth = '150px';
      btn.style.overflow = 'hidden';
      div.append(btn);
    }
    $('saved').append(div);
  });
}
bind('save', 'Save or import presets', manage);

function validate(s) {
  let bad = 'Invalid configuration';
  check(typeof s.lock === 'boolean' && Array.isArray(s.list) && s.list.length <= 10 && Number.isInteger(s.i) && s.list[s.i], bad);
  for (let p of s.list) {
    check(names.includes(p.name), bad);
    for (let [k, v] of Object.entries(defaults())) {
      if (!(k in p)) p[k] = v;
      let q = p[k];
      if (k === 'brand') {
        validateBrand(q);
        continue;
      }
      check(typeof q === typeof v, bad);
      if (typeof v === 'number') {
        let [min, max, step] = {
          frameWidth: [.1, 30, .1],
          cols: [1, 64, 1],
          rows: [1, 64, 1],
          level: [1, 12, 1],
          x: [-100, 200, 1],
          y: [-100, 200, 1],
          angle: [-180, 180, 1],
          start: [-360, 360, 1],
          stroke: [.1, 60, .1],
          step: [1, 1000, 1],
          sides: [3, 100, 1],
          rays: [1, 360, 1],
          major: [1, 64, 1],
          sweep: [1, 360, 1],
          rings: [1, 100, 1],
          depth: [1, 24, 1],
          nested: [1, 12, 1],
          focal: [1, 99, 1]
        }[k] || bounds[k] || [0, 32768, 1];
        if (['margin', 'left', 'right', 'bottom'].includes(k)) {
          max = 32768;
          step = .1;
        }
        check(q >= min && q <= max && Math.abs(q / step - Math.round(q / step)) < 1e-6, bad + ' · ' + k);
      }
      if (typeof v === 'string' && k !== 'name') check(v.startsWith('#') ? /^#[a-f0-9]{6}$/i.test(q) : v === '' || k === 'shapes' ? /^[0-9., ;+-]{0,350}$/.test(q) : {
        base: ['Feature', 'Cover', 'Blank'],
        style: styles,
        edgeStyle: styles,
        fit: ['Contain', 'Cover'],
        mode: ['Blocks', 'Lines'],
        align: ['Start', 'Center', 'End']
      }[k].includes(q), bad);
    }
  }
  svg(s.W, s.H, s.list.map(p => ({
    ...p,
    visible: true
  })));
}
$('json').onchange = async e => {
  try {
    let f = e.target.files[0];
    check(f.size < 200000, 'File too large');
    let s = JSON.parse(await f.text());
    validate(s);
    change(() => state = s);
    fit();
    modal.close();
  } catch (err) {
    $('warn').textContent = err.message;
  }
  e.target.value = '';
};

function download(blob, ext) {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'LazyGrids-' + state.W + 'x' + state.H + '.' + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

async function png(blob, w, h) {
  check(w * h <= 32000000 && Math.max(w, h) <= 16384, 'PNG limit is 32 MP and 16,384 px per side. Use SVG for larger work.');
  let cv = document.createElement('canvas'),
    img = new Image(),
    url = URL.createObjectURL(blob);
  try {
    img.src = url;
    await img.decode();
    let res = await encodeWorker(img, w, h);
    if (!res) {
      cv.width = w;
      cv.height = h;
      let ctx = cv.getContext('2d', {
        alpha: true
      });
      ctx.drawImage(img, 0, 0);
      res = await new Promise(resolve => cv.toBlob(resolve, 'image/png'));
    }
    check(res, 'PNG encoder failed. Try SVG.');
    let head = new DataView(await res.slice(0, 26).arrayBuffer());
    check(head.getUint32(16) === w && head.getUint32(20) === h && head.getUint8(25) === 6, 'Could not verify RGBA dimensions.');
    return res;
  } finally {
    URL.revokeObjectURL(url);
    cv.width = cv.height = 0;
  }
}
$('exportBtn').innerHTML = icon('download') + 'Export';
$('exportBtn').onclick = () => {
  dialog('Export grid', '<p>' + active().name + ' · ' + state.W + ' × ' + state.H + ' px</p><label>Format<select id=format>' + opt(['PNG', 'SVG', 'JSON']) + '</select></label><label>Include<select id=scope>' + opt(['Visible layers', 'Active layer']) + '</select></label><p id=summary></p><div class=row><button id=go class=cta>Download</button></div>');
  let blob, ext;
  function prepare() {
    ext = $('format').value.toLowerCase();
    let json = ext === 'json',
      layers = $('scope').selectedIndex ? [{
        ...active(),
        visible: true
      }] : state.list.filter(p => p.visible);
    $('scope').disabled = json;
    $('go').disabled = false;
    $('warn').textContent = '';
    try {
      check(json || layers.length, 'Show a layer first.');
      blob = new Blob([json ? JSON.stringify(state) : svg(state.W, state.H, layers)], {
        type: json ? 'application/json' : 'image/svg+xml'
      });
      $('summary').textContent = (json ? 'Complete editable configuration' : 'Transparent background · guides only') + (ext === 'png' ? '' : ' · ' + (blob.size / 1024).toFixed(1) + ' KB');
    } catch (e) {
      $('warn').textContent = e.message;
      $('go').disabled = true;
    }
  }
  $('format').onchange = $('scope').onchange = prepare;
  prepare();
  $('go').onclick = async () => {
    let btn = $('go');
    $('format').disabled = $('scope').disabled = true;
    try {
      btn.disabled = true;
      btn.textContent = 'Preparing…';
      let result = ext === 'png' ? await png(blob, state.W, state.H) : blob;
      download(result, ext);
      modal.close();
      $('message').textContent = '✓ ' + ext.toUpperCase() + ' ready';
      setTimeout(() => $('message').textContent = '', 3000);
    } catch (e) {
      $('warn').textContent = e.message;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Download';
      $('format').disabled = false;
      $('scope').disabled = ext === 'json';
    }
  };
};
document.onkeydown = e => {
  if (modal.open || /INPUT|SELECT/.test(e.target.tagName)) return;
  if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    $(e.shiftKey || e.key === 'y' ? 'redo' : 'undo').click();
  }
};
refresh();
