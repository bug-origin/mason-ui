import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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

function resolveTailwindCli() {
  const candidates = [
    resolve(root, 'node_modules/.bin/tailwindcss'),
    resolve(root, '../node_modules/.bin/tailwindcss'),
  ];
  for (const bin of candidates) {
    if (existsSync(bin)) return bin;
  }
  throw new Error(
    'Unable to locate @tailwindcss/cli binary. Install dependencies at the workspace root first.',
  );
}

await mkdir(distComponentStyles, { recursive: true });
await copyFile(resolve(root, 'public/theme-init.js'), resolve(dist, 'theme-init.js'));

// Standard CSS files that contain pure CSS (safe to minify with esbuild)
const standardCssFiles = [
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

// Tailwind CSS v4 directive files (@theme inline / @utility) — preserved verbatim for host JIT
const tailwindDirectiveFiles = ['theme.css', 'utilities.css'];

// Minimal modular core foundation (tokens + base + physical primitives + stone materials)
const coreFiles = [
  'layers.css',
  'tokens.css',
  'base.css',
  'physical-primitives.css',
  'materials.css',
];

const rawByRel = new Map();
for (const rel of standardCssFiles) {
  const srcPath = resolve(stylesDir, rel);
  const content = await readFile(srcPath, 'utf8');
  rawByRel.set(rel, content);
  const minifiedPart = await minifyCss(content);
  await writeFile(resolve(distStyles, rel), minifiedPart);
}

for (const rel of tailwindDirectiveFiles) {
  const srcPath = resolve(stylesDir, rel);
  const content = await readFile(srcPath, 'utf8');
  rawByRel.set(rel, content);
  await writeFile(resolve(distStyles, rel), content);
  await writeFile(resolve(dist, rel), content);
}

// Top-level convenience CSS entry exports
await writeFile(resolve(dist, 'layers.css'), await minifyCss(rawByRel.get('layers.css')));
await writeFile(resolve(dist, 'tokens.css'), await minifyCss(rawByRel.get('tokens.css')));

// Standalone minimal core foundation for tree-shaken component imports
const rawCoreBundle = coreFiles.map((rel) => rawByRel.get(rel)).join('\n\n');
const minCoreBundle = await minifyCss(rawCoreBundle);
await writeFile(resolve(distStyles, 'core.css'), minCoreBundle);

// 1. Tailwind CSS v4 host entry (`@import "@mason-ui/react/tailwind.css"; @import "tailwindcss";`)
//    Zero @import indirection + `@source "./";` so the host's Tailwind v4 JIT discovers every class
//    used in Mason UI's compiled JS bundles while sharing a single utility pool.
const tailwindOrder = [
  'layers.css',
  'tokens.css',
  'theme.css',
  'base.css',
  'physical-primitives.css',
  'utilities.css',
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

const tailwindHeader = [
  '/* ==========================================================================',
  ' * Mason UI (石匠 UI) — Official Tailwind CSS v4 Entry',
  ' * Import BEFORE `@import "tailwindcss";` in your application CSS:',
  ' *   @import "@mason-ui/react/tailwind.css";',
  ' *   @import "tailwindcss";',
  ' * ========================================================================== */',
  '',
  '@source "./*.js";',
  '',
].join('\n');

const distTailwindCss =
  tailwindHeader + tailwindOrder.map((rel) => rawByRel.get(rel)).join('\n\n') + '\n';
await writeFile(resolve(dist, 'tailwind.css'), distTailwindCss);
await writeFile(
  resolve(distStyles, 'tailwind.css'),
  distTailwindCss.replace('@source "./*.js";', '@source "../*.js";'),
);

// 1b. Lightweight Tailwind CSS v4 Core Entry (`@import "@mason-ui/react/tailwind-core.css"; @import "tailwindcss";`)
//     Excludes dates, collections, layout, StoneCard WebGL materials, and workbench stylesheets
//     for lightweight desktop & web apps using core interactive controls.
const tailwindCoreOrder = [
  'layers.css',
  'tokens.css',
  'theme.css',
  'base.css',
  'physical-primitives.css',
  'utilities.css',
  'components/button.css',
  'components/surface.css',
  'components/form.css',
  'components/navigation.css',
  'components/feedback.css',
  'components/overlay.css',
];

const tailwindCoreHeader = [
  '/* ==========================================================================',
  ' * Mason UI (石匠 UI) — Lightweight Core Tailwind CSS v4 Entry',
  ' * Import BEFORE `@import "tailwindcss";` in your application CSS:',
  ' *   @import "@mason-ui/react/tailwind-core.css";',
  ' *   @import "tailwindcss";',
  ' * ========================================================================== */',
  '',
  '@source "./*.js";',
  '',
].join('\n');

const distTailwindCoreCss =
  tailwindCoreHeader + tailwindCoreOrder.map((rel) => rawByRel.get(rel)).join('\n\n') + '\n';
await writeFile(resolve(dist, 'tailwind-core.css'), distTailwindCoreCss);
await writeFile(
  resolve(distStyles, 'tailwind-core.css'),
  distTailwindCoreCss.replace('@source "./*.js";', '@source "../*.js";'),
);

// 2. Standalone zero-config precompiled bundle (`@import "@mason-ui/react/styles.css";`)
//    Compiled via @tailwindcss/cli with NO Preflight so non-Tailwind hosts get every Mason utility
//    and physical `@utility mason-*` material pre-bundled inside `@layer utilities`.
const publicMasonUtilities = [
  'mason-extruded',
  'mason-extruded-primary',
  'mason-extruded-danger',
  'mason-extruded-pill',
  'mason-carved',
  'mason-depth-morph',
  'mason-is-carved',
  'mason-is-extruded',
  'mason-sheet',
  'mason-obsidian-slab',
  'mason-selected-surface',
  'mason-seam-b',
  'mason-seam-t',
  'mason-focus-ring',
].join(' ');

const standaloneEntryPath = resolve(stylesDir, '.mason-standalone.tmp.css');
const standaloneEntryContent = [
  "@import './layers.css';",
  "@import 'tailwindcss/theme.css' layer(theme);",
  "@import 'tailwindcss/utilities.css' layer(utilities);",
  "@source '..';",
  `@source inline("${publicMasonUtilities}");`,
  "@import './tokens.css';",
  "@import './theme.css';",
  "@import './base.css';",
  "@import './physical-primitives.css';",
  "@import './utilities.css';",
  "@import './components/button.css';",
  "@import './components/surface.css';",
  "@import './components/layout.css';",
  "@import './components/form.css';",
  "@import './components/collections.css';",
  "@import './components/dates.css';",
  "@import './components/navigation.css';",
  "@import './components/feedback.css';",
  "@import './components/overlay.css';",
  "@import './materials.css';",
  "@import './workbench.css';",
  '',
].join('\n');

const distStylesOutPath = resolve(dist, 'styles.css');
const tailwindBin = resolveTailwindCli();

await writeFile(standaloneEntryPath, standaloneEntryContent);
try {
  execFileSync(
    tailwindBin,
    ['-i', standaloneEntryPath, '-o', distStylesOutPath, '--minify', '--silent'],
    { cwd: root, stdio: 'inherit' },
  );
} finally {
  await rm(standaloneEntryPath, { force: true });
}

const compiledFullCss = await readFile(distStylesOutPath, 'utf8');
const fullMinBytes = Buffer.byteLength(compiledFullCss);
const fullGzipBytes = gzipSync(compiledFullCss).length;
const tailwindRawBytes = Buffer.byteLength(distTailwindCss);
const tailwindGzipBytes = gzipSync(distTailwindCss).length;
const tailwindCoreRawBytes = Buffer.byteLength(distTailwindCoreCss);
const tailwindCoreGzipBytes = gzipSync(distTailwindCoreCss).length;
const coreMinBytes = Buffer.byteLength(minCoreBundle);
const coreGzipBytes = gzipSync(minCoreBundle).length;

console.log(
  `Mason UI assets prepared in dist/: styles.css ${formatKb(fullMinBytes)} (${formatKb(fullGzipBytes)} gzip), tailwind.css ${formatKb(tailwindRawBytes)} (${formatKb(tailwindGzipBytes)} gzip), tailwind-core.css ${formatKb(tailwindCoreRawBytes)} (${formatKb(tailwindCoreGzipBytes)} gzip), core.css ${formatKb(coreMinBytes)} (${formatKb(coreGzipBytes)} gzip).`,
);
