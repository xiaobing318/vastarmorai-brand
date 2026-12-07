import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import { icons, parseSvg, root } from './generate-icons.mjs';

const expected = icons();
const files = readdirSync(join(root, 'logo/svg'), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name).slice(root.length).split(sep).join('/'));
assert.deepEqual(files.sort(), [...expected.keys()].sort(), 'Unexpected or missing icon files');

for (const [file, content] of expected) {
  const actual = readFileSync(join(root, file), 'utf8');
  assert.equal(actual, content, file + ' is out of date. Run npm run generate.');
  const svg = parseSvg(actual);
  const mask = file.includes('maskable');
  const pixels = file.endsWith('192x192.svg') ? '192' : '512';
  assert.equal(svg.getAttribute('width'), pixels);
  assert.equal(svg.getAttribute('height'), pixels);
  const [, , width, height] = svg.getAttribute('viewBox').split(' ').map(Number);
  assert.equal(width, height);
  const group = svg.getElementsByTagName('g')[0];
  const scale = Number(group.getAttribute('transform').match(/scale\(([\d.]+)\)/)[1]);
  const fill = file.endsWith('-dark.svg') || mask ? '#FAFAFA' : '#111111';
  for (const shape of Array.from(group.getElementsByTagName('*'))) {
    assert.equal(shape.getAttribute('fill'), fill, file);
  }
  assert(!actual.includes('currentColor'));
  if (file.includes('favicon')) assert.equal(scale, 0.96);
  if (mask) {
    assert(scale * Math.SQRT2 <= 0.8);
    assert.equal(svg.getElementsByTagName('rect')[0].getAttribute('fill'), '#111111');
  }
}

for (const file of ['fonts/OFL.txt', 'css/LICENSE', 'LICENSE', 'BRAND-USAGE.md']) {
  assert(readFileSync(join(root, file), 'utf8').trim(), file);
}
const fonts = readFileSync(join(root, 'css/fonts.css'), 'utf8');
for (const [, path] of fonts.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
  assert.equal(readFileSync(join(root, 'css', path)).readUInt32BE(), 0x00010000, path);
}
console.log('Verified ' + expected.size + ' icons, font references and license files.');
