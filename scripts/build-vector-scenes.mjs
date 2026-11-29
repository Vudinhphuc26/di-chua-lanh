import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { buildHomePieces } from './vector-scenes/home.mjs';
import { buildAirportPieces } from './vector-scenes/airport.mjs';
import { buildBridgePieces } from './vector-scenes/bridge.mjs';

const execFileAsync = promisify(execFile);
const ROOT = path.resolve(import.meta.dirname, '..');
const SVG_CACHE_DIR = path.join(ROOT, 'scripts', 'vector-scenes', '.svg-cache');
const OUT_BASE = path.join(ROOT, 'apps', 'web', 'public', 'assets', 'scenes');
const RSVG_BIN = '/opt/homebrew/bin/rsvg-convert';

const SCALE = 2; // 2x HiDPI (4K 3840x2160 for full layers, 2x crispness for every prop)

async function compileGroup(sceneSlug, pieces) {
  const svgDir = path.join(SVG_CACHE_DIR, sceneSlug);
  const outDir = path.join(OUT_BASE, sceneSlug);
  fs.mkdirSync(svgDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  await Promise.all(
    pieces.map(async (piece) => {
      const svgPath = path.join(svgDir, `${piece.name}.svg`);
      const pngPath = path.join(outDir, `${piece.name}.png`);
      fs.writeFileSync(svgPath, piece.svg, 'utf8');
      await execFileAsync(RSVG_BIN, [
        '-w',
        String(piece.w * SCALE),
        '-h',
        String(piece.h * SCALE),
        '-f',
        'png',
        '-o',
        pngPath,
        svgPath,
      ]);
      const stat = fs.statSync(pngPath);
      if (stat.size < 200) {
        throw new Error(`Compiled PNG unexpectedly small: ${pngPath} (${stat.size}B)`);
      }
      console.log(
        `  [${sceneSlug}] ${piece.name}.png -> ${piece.w * SCALE}x${piece.h * SCALE} (${Math.round(stat.size / 1024)} KB)`,
      );
    }),
  );
}

async function main() {
  if (!fs.existsSync(RSVG_BIN)) {
    throw new Error(`rsvg-convert not found at ${RSVG_BIN}`);
  }
  console.log('Building 2x HiDPI modular vector scene layers...');
  const home = buildHomePieces();
  const airport = buildAirportPieces();
  const bridge = buildBridgePieces();

  await compileGroup('home', home);
  await compileGroup('airport', airport);
  await compileGroup('bridge', bridge);

  const total = home.length + airport.length + bridge.length;
  console.log(`Done! Compiled ${total} modular 2x PNG layers into apps/web/public/assets/scenes/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
