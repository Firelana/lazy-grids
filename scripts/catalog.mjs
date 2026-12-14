import fs from 'node:fs';
import { groups } from '../src/engine.ts';
import { methods, sources, variants, aliases } from '../src/catalog.js';
let doc = '# Lazy Grids reference\n\nGuides use the inset rectangle after margins, stroke allowances and padding. Rotation is about its center. Circles and canonical ratios fit proportionally. Turning or cropping can remove parts of the construction. Each option supports flips, rotation, styles and layer clipping. Related arrangements are variations. References provide background, not a claim that every flexible arrangement is prescribed by the source.\n';
for (let [group, names] of Object.entries(groups)) {
  doc += '\n## ' + group + '\n';
  for (let n of names.split('|')) {
    if (!methods[n]) throw Error(n);
    let ref = sources[n] || sources[group];
    doc += '\n### ' + n + '\n\n' + methods[n] + '\n\nVariations include ' + variants(n).map(t => t[0].toLowerCase()).join(', ') + '. ' + (aliases(n) ? 'Related search terms include ' + aliases(n) + '. ' : '') + '[Background reading](' + ref[1] + ')\n';
  }
}
fs.writeFileSync('docs/grids.md', doc);
