import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOMParser } from '@xmldom/xmldom';

export const root = fileURLToPath(new URL('../', import.meta.url));

export function parseSvg(xml) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error('Expected a standalone SVG without a DTD');
  const svg = new DOMParser({ onError: (_, message) => { throw Error(message); } })
    .parseFromString(xml, 'image/svg+xml').documentElement;
  if (svg.tagName !== 'svg' || svg.namespaceURI !== 'http://www.w3.org/2000/svg') {
    throw Error('Expected an SVG root');
  }
  return svg;
}

export function icons() {
  const source = readFileSync(join(root, 'logo/source/logo.svg'), 'utf8');
  const svg = parseSvg(source);
  const box = svg.getAttribute('viewBox').trim().split(/[ ,]+/).map(Number);
  const [x, y, w, h] = box;
  if (box.length !== 4 || !box.every(Number.isFinite) || w <= 0 || h <= 0) {
    throw Error('Expected a finite viewBox with positive dimensions');
  }

  // Only import the geometry of our monochrome master into the inline UI mark.
  const shapes = Array.from(svg.getElementsByTagName('*'));
  if (!shapes.length) throw Error('Missing artwork');
  for (const shape of shapes) {
    if (!['path', 'polygon', 'polyline', 'rect', 'circle', 'g'].includes(shape.tagName) ||
        shape.parentNode !== svg || shape.childNodes.length ||
        shape.getAttribute('fill') !== 'currentColor' ||
        Array.from(shape.attributes).some(a =>
          !['d', 'points', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r', 'fill', 'fill-rule', 'transform'].includes(a.name))) {
      throw Error('Use flat SVG shapes with fill="currentColor"');
    }
  }
  const geometry = shapes.map(s => s.toString().replace(' xmlns="http://www.w3.org/2000/svg"', '')).join('\n    ');
  const side = Math.max(w, h);
  const number = n => Number(n.toFixed(6));
  const files = new Map();
  function draw(path, color, size, scale, background) {
    const offsetX = number(side / 2 - (x + w / 2) * scale);
    const offsetY = number(side / 2 - (y + h / 2) * scale);
    const bg = background ? '  <rect width="100%" height="100%" fill="' + background + '"/>\n' : '';
    const body = geometry.replaceAll('currentColor', color);
    files.set('logo/svg/' + path + '.svg',
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${side} ${side}" fill="none">
${bg}  <g transform="translate(${offsetX} ${offsetY}) scale(${scale})">
    ${body}
  </g>
</svg>
`);
  }

  const ink = '#111111', paper = '#FAFAFA';
  for (const theme of ['light', 'dark']) {
    const light = theme === 'light';
    const color = light ? ink : paper;
    draw('icon/icon-' + theme, color, 512, 1);
    draw('app/web/favicon' + (light ? '' : '-dark'), color, 512, 0.96);
    draw('social/x/x-avatar-' + theme, color, 512, 0.68, light ? paper : ink);
    draw('lockup/llama/logo-llama-' + theme, color, 512, 1);
  }
  // A square at 55% has a diagonal under 80%, within the maskable safe circle.
  for (const size of [192, 512]) {
    draw(`app/web/maskable-icon-${size}x${size}`, paper, size, 0.55, ink);
  }
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [file, content] of icons()) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
    console.log(file);
  }
}
