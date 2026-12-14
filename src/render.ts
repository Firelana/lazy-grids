import { area, geometry, check, type Layer } from './engine.ts';
const memo = new Map<string, string[]>();

export function render(p: Layer, W: number, H: number, id: string, preview = false) {
  let {
      x,
      y,
      w,
      h,
      d
    } = area(p, W, H),
    a = w - 2 * d,
    b = h - 2 * d,
    s = p.safePixelsW || W * p.safeW / 100,
    t = p.safePixelsH || H * p.safeH / 100;
  check(!p.safe || s <= W && t <= H, 'Safe area exceeds the canvas.');
  let key = JSON.stringify([a, b, p]),
    paths = memo.get(key);
  if (!paths) {
    paths = geometry(p, a, b);
    if (memo.size >= 24) memo.delete(memo.keys().next().value!);
    memo.set(key, paths);
  }
  function rect(x: number, y: number, w: number, h: number, r = 0) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"/>';
  }
  function pen(color: string, v: number, o: number, style: string) {
    return 'fill="none" stroke="' + color + '" stroke-width="' + v + '" opacity="' + o / 100 + '" ' + (style === 'Solid' ? '' : 'stroke-dasharray="' + (style === 'Dotted' ? '0' : p.dash) + ' ' + (style === 'Dotted' ? p.space + v : p.space) + '" stroke-linecap="' + (style === 'Dotted' ? 'round' : 'butt') + '"');
  }
  let safe = rect((W - s) / 2, (H - t) / 2, s, t),
    clip = rect(x + d, y + d, a, b, Math.max(0, p.round - d));
  let out = '<defs><clipPath id="b' + id + '">' + clip + '</clipPath><clipPath id="s' + id + '">' + safe + '</clipPath></defs>';
  if (p.safe && p.shade && preview) out += '<path fill="#161822" opacity=".25" fill-rule="evenodd" d="M0 0H' + W + 'V' + H + 'H0Z M' + (W - s) / 2 + ' ' + (H - t) / 2 + 'h' + s + 'v' + t + 'h-' + s + 'Z"/>';
  out += '<g ' + (p.safe && p.crop ? 'clip-path="url(#s' + id + ')"' : '') + '><g ' + (p.clip ? 'clip-path="url(#b' + id + ')"' : '') + '><g transform="translate(' + (x + w / 2) + ' ' + (y + h / 2) + ') rotate(' + p.rotation + ') scale(' + (p.flipX ? -1 : 1) + ' ' + (p.flipY ? -1 : 1) + ') translate(' + -a / 2 + ' ' + -b / 2 + ')">';
  paths.forEach((path, i) => {
    if (path && (i ? p.secondary : p.primary)) out += '<path ' + pen(i ? p.accent : p.color, p.weight, p.opacity, p.style) + ' d="' + path + '"/>';
  });
  out += '</g></g></g>';
  if (p.frame) out += '<g ' + pen(p.frameColor, p.frameWidth, 100, 'Solid') + '>' + rect(p.frameWidth / 2, p.frameWidth / 2, Math.max(0, W - p.frameWidth), Math.max(0, H - p.frameWidth)) + '</g>';
  if (p.border) for (let i = 0; i < p.nested; i++) {
    let e = p.inset + p.stroke * (.5 + 2 * i);
    out += '<g ' + pen(p.edge, p.stroke, p.edgeOpacity, p.edgeStyle) + '>' + rect(x + e, y + e, w - e * 2, h - e * 2, Math.max(0, p.round - e)) + '</g>';
  }
  if (p.safe && p.showSafe) out += '<g ' + pen(p.safeColor, p.weight, 100, 'Dashed') + '>' + safe + '</g>';
  return out;
}

export function svg(W: number, H: number, layers: Layer[], preview = false) {
  check(Number.isInteger(W) && Number.isInteger(H) && W >= 1 && H >= 1 && W <= 32768 && H <= 32768, 'Use whole dimensions from 1 to 32,768 px.');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + layers.map((p, i) => p.visible ? render(p, W, H, String(i), preview) : '').join('') + '</svg>';
}
