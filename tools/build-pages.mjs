import { cp, mkdir, readFile, readdir, rm, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, relative } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'dist');
const files = [
  'index.html', 'styles.css', 'app.js', 'favicon.svg',
  'content-atlas.css', 'content-atlas.js',
  'design-decisions.css', 'design-decisions.js',
  'physics-labs.css', 'physics-labs.js',
  'pattern-gallery.css', 'pattern-gallery.js', 'typography.css', '_headers'
];

// Check every required input before replacing the previous build.
for (const name of files) {
  if (!(await stat(resolve(root, name))).isFile()) throw new Error(`Missing static file: ${name}`);
}
const downloads = resolve(root, 'downloads');
if (!(await stat(downloads)).isDirectory()) throw new Error('Missing downloads directory');
const fonts = resolve(root, 'assets/fonts');
for (const name of ['fieldnotes-han-sans-sc.woff2', 'fieldnotes-han-serif-sc.woff2']) {
  if (!(await stat(resolve(fonts, name))).isFile()) throw new Error(`Missing font: ${name}`);
}

// The only recursively replaced directory is this checkout's literal dist/.
if (relative(root, output) !== 'dist') throw new Error('Build output must be the project dist directory');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const name of files) await cp(resolve(root, name), resolve(output, name));
await cp(downloads, resolve(output, 'downloads'), { recursive: true });
await cp(fonts, resolve(output, 'assets/fonts'), { recursive: true });

// A successful build must also have every local page link and asset available.
const html = await readFile(resolve(output, 'index.html'), 'utf8');
for (const [, url] of html.matchAll(/(?:href|src)="(\.\/[^"?#]+)(?:[?#][^"]*)?"/g)) {
  const target = resolve(output, url);
  const path = relative(output, target);
  if (path === '..' || path.startsWith('../') || path.startsWith('..\\')) throw new Error(`Static URL escapes output: ${url}`);
  if (!(await stat(target)).isFile()) throw new Error(`Missing deployed resource: ${url}`);
}
async function countFiles(directory) {
  let count = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    count += entry.isDirectory() ? await countFiles(resolve(directory, entry.name)) : 1;
  }
  return count;
}
console.log(`Cloudflare static build ready: dist/ (${await countFiles(output)} files)`);
