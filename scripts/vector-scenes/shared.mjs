/**
 * Shared SVG Vector Helpers for 35100cfd-style glossy Cel-Shaded 2D Game Art.
 * Uses strict SVG 1.1 syntax for 100% deterministic rsvg-convert HiDPI rendering.
 */

export const INK = '#4a251b';

export function wrapSvg(width, height, defs, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    ${defs}
  </defs>
  ${body}
</svg>`;
}

export function linGrad(id, x1, y1, x2, y2, stops) {
  const stopTags = stops
    .map(([offset, color, opacity = 1]) =>
      opacity < 1
        ? `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`
        : `<stop offset="${offset}" stop-color="${color}"/>`,
    )
    .join('');
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stopTags}</linearGradient>`;
}

export function radGrad(id, cx, cy, r, stops) {
  const stopTags = stops
    .map(([offset, color, opacity = 1]) =>
      opacity < 1
        ? `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`
        : `<stop offset="${offset}" stop-color="${color}"/>`,
    )
    .join('');
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stopTags}</radialGradient>`;
}

/**
 * Stylized fluffy casual-tycoon vector cloud cluster (cream-white highlight + cool sky underside).
 */
export function vectorCloud(cx, cy, scale = 1, tint = '#ffffff') {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">
    <ellipse cx="0" cy="20" rx="98" ry="26" fill="#d9eeff" opacity="0.7"/>
    <path d="M-86 16 C-102 16 -108 -6 -88 -14 C-86 -36 -56 -46 -36 -30 C-22 -58 24 -58 38 -28 C60 -38 88 -24 84 -2 C102 4 98 22 76 22 Z" fill="${tint}" stroke="#9ec9e8" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-74 -12 C-62 -26 -42 -26 -30 -16 M-12 -36 C6 -44 26 -36 32 -20" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
  </g>`;
}

/**
 * Glossy cel-shaded lush bush/foliage cluster matching 35100cfd.jpeg grass/tree style.
 */
export function vectorBushCluster(cx, cy, scale = 1) {
  return `<g transform="translate(${cx} ${cy}) scale(${scale})">
    <ellipse cx="0" cy="24" rx="74" ry="22" fill="#3a6e17" opacity="0.28"/>
    <path d="M-66 20 C-74 -6 -52 -24 -32 -16 C-26 -46 22 -50 32 -18 C54 -28 76 -8 66 20 Z" fill="#52aa20" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-56 10 C-62 -10 -44 -24 -28 -14 C-20 -40 16 -42 26 -14 C44 -22 60 -6 52 10 C32 18 -34 18 -56 10 Z" fill="#8be034"/>
    <ellipse cx="-8" cy="-22" rx="18" ry="8" fill="#c8ff6e" opacity="0.85"/>
    <ellipse cx="26" cy="-10" rx="11" ry="5" fill="#c8ff6e" opacity="0.75"/>
  </g>`;
}

/**
 * Glossy 35100cfd split-leaf Monstera stem helper.
 */
export function monsteraLeaf(x, y, rotDeg, scale = 1, color = '#5ec22b', hi = '#9af048') {
  return `<g transform="translate(${x} ${y}) rotate(${rotDeg}) scale(${scale})">
    <path d="M0 44 C-2 22 -2 8 0 0" stroke="#367a17" stroke-width="5" stroke-linecap="round"/>
    <path d="M0 0 C-36 -8 -54 -40 -40 -70 L-16 -56 L-32 -84 C-22 -106 22 -106 32 -84 L16 -56 L40 -70 C54 -40 36 -8 0 0 Z" fill="${color}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-6 -12 C-24 -22 -34 -42 -26 -62 L-8 -48 L-18 -76 C-12 -88 0 -92 0 -92 L0 -12 Z" fill="${hi}" opacity="0.65"/>
    <path d="M0 -8 L0 -84 M0 -36 L-22 -50 M0 -56 L20 -68" fill="none" stroke="#387f16" stroke-width="3" stroke-linecap="round" opacity="0.6"/>
  </g>`;
}
