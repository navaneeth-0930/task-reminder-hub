import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(rootDir, 'dist', 'index.html');
const target = resolve(
  rootDir,
  'android',
  'app',
  'src',
  'main',
  'assets',
  'index.html'
);

if (!existsSync(source)) {
  console.error(`Build artifact not found: ${source}`);
  process.exit(1);
}

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
console.log(`Synced Android WebView bundle -> ${target}`);
