import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const srcWasm = resolve(rootDir, 'node_modules/@mediapipe/tasks-vision/wasm');
const destWasm = resolve(rootDir, 'apps/web/public/mediapipe/wasm');

if (existsSync(srcWasm)) {
  mkdirSync(destWasm, { recursive: true });
  cpSync(srcWasm, destWasm, { recursive: true });
  console.log('[sync-mediapipe-wasm] Synced MediaPipe WASM files to apps/web/public/mediapipe/wasm');
} else {
  console.warn('[sync-mediapipe-wasm] @mediapipe/tasks-vision/wasm not found yet — skipping.');
}
