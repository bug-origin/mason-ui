import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { transform } from 'esbuild';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = resolve(root, 'dist');
const stylesDir = resolve(root, 'src/styles');
const distStyles = resolve(dist, 'styles');
const distComponentStyles = resolve(distStyles, 'components');

async function minifyCss(css) {
  const result = await transform(css, {
    loader: 'css',
    minify: true,
    legalComments: 'none',
  });
  return result.code;
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

await mkdir(distComponentStyles, { recursive: true });
await copyFile(resolve(root, 'public/theme-init.js'), resolve(dist, 'theme-init.js'));

// Ordered CSS layers & modular component stylesheets
const orderedFiles = [
  'layers.css',
  'tokens.css',
  'base.css',
  'physical-primitives.css',
  'components/button.css',
  'components/surface.css',
  'components/layout.css',
  'components/form.css',
  'components/collections.css',
  'components/dates.css',
  'components/navigation.css',
  'components/feedback.css',
  'components/overlay.css',
  'materials.css',
  'workbench.css',
];

// Minimal modular core foundation (tokens + base + physical primitives + stone materials)
const coreFiles = [
  'layers.css',
  'tokens.css',
  'base.css',
  'physical-primitives.css',
  'materials.css',
];

const rawByRel = new Map();
const chunks = [];
for (const rel of orderedFiles) {
  const srcPath = resolve(stylesDir, rel);
  const content = await readFile(srcPath, 'utf8');
  rawByRel.set(rel, content);
  chunks.push(content);
  const minifiedPart = await minifyCss(content);
  await writeFile(resolve(distStyles, rel), minifiedPart);
}

const rawTokens = rawByRel.get('tokens.css');
await writeFile(resolve(dist, 'tokens.css'), await minifyCss(rawTokens));

// Standalone minimal core foundation for tree-shaken component imports
const rawCoreBundle = coreFiles.map((rel) => rawByRel.get(rel)).join('\n\n');
const minCoreBundle = await minifyCss(rawCoreBundle);
await writeFile(resolve(distStyles, 'core.css'), minCoreBundle);

// Standalone full stylesheet bundle with zero @import indirection
const rawFullBundle = chunks.join('\n\n');
const minFullBundle = await minifyCss(rawFullBundle);
await writeFile(resolve(dist, 'styles.css'), minFullBundle);

const fullRawBytes = Buffer.byteLength(rawFullBundle);
const fullMinBytes = Buffer.byteLength(minFullBundle);
const fullGzipBytes = gzipSync(minFullBundle).length;
const coreMinBytes = Buffer.byteLength(minCoreBundle);
const coreGzipBytes = gzipSync(minCoreBundle).length;

console.log(
  `Mason UI assets prepared in dist/: styles.css ${formatKb(fullRawBytes)} -> ${formatKb(fullMinBytes)} (${formatKb(fullGzipBytes)} gzip), core.css ${formatKb(coreMinBytes)} (${formatKb(coreGzipBytes)} gzip).`,
);
