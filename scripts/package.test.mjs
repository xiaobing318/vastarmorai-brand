import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import test from 'node:test';
import { icons, root } from './generate-icons.mjs';

const require = createRequire(import.meta.url);
const { name, version } = require('../package.json');
const assets = [
  ...icons().keys(), 'logo/source/logo.svg',
  'css/colors.css', 'css/communications.css', 'css/fonts.css', 'css/LICENSE',
  'fonts/OFL.txt', 'fonts/variable/LlamaSans[opsz,wght].ttf', 'fonts/variable/LlamaMono[wght].ttf'
];

test('Consumers can resolve all brand resources by package subpath', () => {
  for (const path of assets) assert.equal(require.resolve(name + '/' + path), join(root, path));
});

test('The published package contains only assets, metadata and usage terms', () => {
  const [pack] = JSON.parse(execFileSync(process.execPath, [
    process.env.npm_execpath, 'pack', '--dry-run', '--ignore-scripts', '--json'
  ], { cwd: root, encoding: 'utf8' }));
  assert.equal(pack.name, '@vastarmorai/vastarmorai-brand');
  assert.equal(pack.version, version);
  assert.deepEqual(pack.files.map(f => f.path).sort(),
    [...assets, 'package.json', 'README.md', 'BRAND-USAGE.md', 'LICENSE'].sort());
});
