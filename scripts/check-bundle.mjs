// Post-build guard for dist/: startup JS budget and no external hosts.
// Usage: node scripts/check-bundle.mjs [distDir]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = process.argv[2] ?? 'dist';
const JS_BUDGET_GZIP = 60 * 1024;

// Strings that appear inside library code but never trigger requests.
const ALLOWED_URL_PREFIXES = [
  'http://www.w3.org/', // XML/SVG namespaces
  'https://svelte.dev/e/', // Svelte runtime error links
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(dist);
let failed = false;

// 1. Startup JS budget: every JS chunk referenced from index.html (entry + modulepreload).
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const startupJs = [...html.matchAll(/(?:src|href)="\.?\/?([^"]+\.js)"/g)].map((m) => join(dist, m[1]));
const startupGzip = startupJs.reduce((sum, f) => sum + gzipSync(readFileSync(f)).length, 0);
console.log(`Startup JS: ${startupJs.length} file(s), ${(startupGzip / 1024).toFixed(1)} KB gzip (budget ${JS_BUDGET_GZIP / 1024} KB)`);
if (startupJs.length === 0) {
  console.error('✗ No startup JS found in index.html');
  failed = true;
} else if (startupGzip > JS_BUDGET_GZIP) {
  console.error('✗ Startup JS over budget');
  failed = true;
}

// 2. No external hosts in text assets.
const TEXT_EXT = new Set(['.html', '.js', '.css', '.json', '.svg', '.webmanifest']);
for (const file of files.filter((f) => TEXT_EXT.has(extname(f)))) {
  const text = readFileSync(file, 'utf8');
  for (const [url] of text.matchAll(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`)<>]*/gi)) {
    if (!url.startsWith('http')) continue; // protocol-relative or comment noise
    if (ALLOWED_URL_PREFIXES.some((p) => url.startsWith(p))) continue;
    console.error(`✗ External URL in ${relative(dist, file)}: ${url}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log('✓ dist/ OK: within budget, no external URLs');
