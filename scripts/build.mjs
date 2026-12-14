import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const read = file => readFileSync('src/' + file, 'utf8');

// Keep a single module scope so opening the downloaded HTML needs no server.
const scripts = [
  'engine.ts', 'render.ts', 'catalog.js', 'raster.js', 'handles.js',
  'app.js', 'controls.js', 'examples.js', 'wordmark.js', 'dialogs.js'
];

function inline(file) {
  const source = read(file);
  if (!file.endsWith('.ts')) return source;
  return stripTypeScriptTypes(source.replace(/^import .*$/gm, ''));
}

const html = read('template.html')
  .replace('/*STYLE*/', () => read('style.css'))
  .replace('/*CODE*/', () => scripts.map(inline).join('\n'));

mkdirSync('dist', { recursive: true });
mkdirSync('artifacts', { recursive: true });
writeFileSync('dist/index.html', html);

