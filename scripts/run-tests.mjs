// Runs every src/**/*.test.ts file with Node's built-in test runner.
// esbuild compiles TypeScript first. (Vitest can replace this later: the tests
// only use node:test and node:assert, so they stay simple to move.)
import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const outdir = join(root, '.test-build');

function findTests(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return findTests(p);
    return name.endsWith('.test.ts') ? [p] : [];
  });
}

const entries = findTests(join(root, 'src'));
if (entries.length === 0) {
  console.log('No tests found.');
  process.exit(0);
}

rmSync(outdir, { recursive: true, force: true });
await build({
  entryPoints: entries,
  outdir,
  outbase: join(root, 'src'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  outExtension: { '.js': '.mjs' },
  logLevel: 'warning',
});

const files = entries.map((e) => join(outdir, relative(join(root, 'src'), e)).replace(/\.ts$/, '.mjs'));
const result = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
process.exit(result.status ?? 1);
