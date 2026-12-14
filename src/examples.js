function sample(n, art = true) {
  let p = {
    ...defaults(n),
    vGuides: '200,400',
    hGuides: '200',
    weight: n === 'Pixel' ? .5 : 1.6,
    step: 32,
    gap: 12,
    gy: 12,
    cols: 4,
    rows: 3,
    opacity: 85,
    color: '#7351ee',
    accent: '#ed4b3c',
    shapes: '2,90,45,360,270;3,270,180,135,0'
  };
  let cat = category(n),
    graphic = ['Geometry', 'Alternative', 'Symmetry'].includes(cat);
  let content = graphic ? '<g transform="translate(300 200)" fill="#182029"><circle r="117"/><circle cx="44" cy="-34" r="61" fill="#e6fa83"/><path d="M-120 80L0 -60 88 80Z" fill="#ff6341"/></g><text x="32" y="363" font-size="17">FORM / 06</text>' : '<rect x="30" y="20" width="264" height="236" fill="#202323"/><circle cx="162" cy="138" r="93" fill="#ff6542"/><path d="M30 256 162 138 294 256Z" fill="#def576"/><text x="306" y="54" font-size="20">STUDIO  /  03</text><text x="306" y="215" font-size="44" font-weight="bold">OPEN</text><text x="306" y="254" font-size="44" font-weight="bold">HOUSE</text><text x="30" y="345" font-size="40">SAT  18.00</text><text x="306" y="345" font-size="18">PRINT + TYPE</text>';
  return '<svg viewBox="0 0 600 400" style="width:100%;background:#f5f3ec;border-radius:7px"><g fill="#202323" font-family="Arial">' + (art ? content : '') + '</g>' + render(p, 600, 400, art ? 'artdemo' : 'hoverdemo') + '</svg>';
}

function showExample(n) {
  dialog(n, '<div id=illustration>' + sample(n) + '</div><p>' + methods[n] + '</p><p>' + guide[category(n)] + '</p><button id=toggleExample class=variant>Hide sample artwork</button><p>Illustrative layout with default guides. Exports exclude this artwork.</p>');
  let on = true;
  $('toggleExample').onclick = () => {
    on = !on;
    $('illustration').innerHTML = sample(n, on);
    $('toggleExample').textContent = on ? 'Hide sample artwork' : 'Show sample artwork';
  };
}
let hoverTimer;
const floating = document.createElement('aside');
floating.id = 'inspect';
floating.hidden = true;
stage.append(floating);

function endHover() {
  clearTimeout(hoverTimer);
  floating.hidden = true;
}
$('cards').addEventListener('pointerover', e => {
  let n = e.target.closest('button')?.dataset.name;
  if (!n || e.pointerType !== 'mouse' || innerWidth <= 900) return;
  endHover();
  hoverTimer = setTimeout(() => {
    floating.innerHTML = '<h2>' + n + '</h2>' + sample(n, false) + '<p>' + category(n) + ' · ' + methods[n] + '</p><p>' + guide[category(n)] + '</p><p>' + variants(n).map(v => v[0]).join(' / ') + '</p>';
    floating.hidden = false;
  }, 380);
});
$('cards').addEventListener('pointerout', endHover);
$('cards').addEventListener('click', endHover);

function extraControls() {
  if (!$('panel').querySelector('section') || layerTab) return;
  let p = active(),
    row = document.createElement('div');
  row.className = 'actions';
  let colors = prefs.colors || [];
  row.innerHTML = '<button id=keepColor>+ Save color</button>' + colors.map(color => '<button class=chip title="' + color + '" style="background:' + color + '" data-color="' + color + '"></button>').join('');
  $('sl').parentNode.after(row);
  $('keepColor').onclick = () => {
    prefs.colors = [p.color, ...colors.filter(c => c !== p.color)].slice(0, 10);
    persist();
    panel();
  };
  row.querySelectorAll('[data-color]').forEach(b => b.onclick = () => change(() => p.color = b.dataset.color));
  let select = $('looks');
  if (select) {
    let btn = document.createElement('button');
    btn.textContent = 'Delete selected style';
    btn.onclick = () => {
      if (select.selectedIndex) {
        prefs.looks.splice(select.selectedIndex - 1, 1);
        panel();
        persist();
      }
    };
    select.onchange = e => {
      let i = select.selectedIndex;
      if (i) {
        change(() => Object.assign(p, prefs.looks[i - 1]));
        $('looks').selectedIndex = i;
      }
    };
    select.parentNode.after(btn);
  }
}
