export type UiIconName =
  | 'coin'
  | 'clock'
  | 'signal'
  | 'scale_bag'
  | 'gear'
  | 'menu_bars'
  | 'info_i'
  | 'plus_orb'
  | 'coop_party'
  | 'suitcase'
  | 'planner'
  | 'wardrobe'
  | 'room_switch'
  | 'prank_sandal'
  | 'queue_ticket'
  | 'xray_scanner'
  | 'pose_heart'
  | 'photo_album'
  | 'taxi_next'
  | 'plane_next'
  | 'camera_shutter'
  | 'receipt_seal'
  | 'star_gold'
  | 'star_empty'
  | 'wax_seal'
  | 'close_x'
  | 'trash'
  | 'check'
  | 'warning_triangle'
  | 'bonk_fist'
  | 'rock_heavy'
  | 'shirt_layer'
  | 'security_shield'
  | 'mic_on'
  | 'mic_off'
  | 'speaker'
  | 'music'
  | 'sparkle';

const INK = '#4a251b';
const CREAM = '#fff8e8';

/**
 * Dùng trực tiếp ảnh PNG vẽ tay chuẩn M's Farm đã tách nền cho các biểu tượng vật phẩm khớp nguyên bản!
 */
const PROP_PNG_ICONS: Partial<Record<UiIconName, string>> = {
  suitcase: '/assets/props/prop_suitcase_closed.png',
  wardrobe: '/assets/props/item_ao_hoa_chuoi.png',
  prank_sandal: '/assets/props/item_dep_to_ong.png',
  rock_heavy: '/assets/props/item_cuc_da_3kg.png',
};

const ICON_BODY: Record<string, string> = {
  coin: `
    <ellipse cx="32" cy="36" rx="24" ry="23" fill="#b86b0f" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="32" cy="30" r="23" fill="#ffcf44" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="32" cy="30" r="17" fill="#f3a61e" stroke="#b86b0f" stroke-width="2.5"/>
    <path d="M32 17l4.2 8.4 9.2 1.4-6.7 6.5 1.6 9.1L32 38l-8.3 4.4 1.6-9.1-6.7-6.5 9.2-1.4z" fill="#fff4b8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M16 19a18 18 0 0 1 20-7" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.82"/>
  `,
  clock: `
    <circle cx="15" cy="17" r="7" fill="#e85a47" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="49" cy="17" r="7" fill="#e85a47" stroke="${INK}" stroke-width="3.2"/>
    <path d="M15 53l5-7M49 53l-5-7" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="32" cy="35" r="22" fill="#c67832" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="32" cy="32" r="21" fill="#ffd966" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="32" cy="32" r="15.5" fill="#fffaf0" stroke="${INK}" stroke-width="2.6"/>
    <path d="M32 21v11l7.5 4.5" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="3" fill="#e85a47"/>
    <path d="M21 20a14 14 0 0 1 11-4" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
  `,
  signal: `
    <rect x="8" y="40" width="11" height="14" rx="4.5" fill="#7ad92b" stroke="${INK}" stroke-width="3.2"/>
    <rect x="21" y="30" width="11" height="24" rx="4.5" fill="#9de841" stroke="${INK}" stroke-width="3.2"/>
    <rect x="34" y="20" width="11" height="34" rx="4.5" fill="#ffca4b" stroke="${INK}" stroke-width="3.2"/>
    <rect x="47" y="10" width="11" height="44" rx="4.5" fill="#3bb5f5" stroke="${INK}" stroke-width="3.2"/>
    <path d="M51 15v10M38 25v8" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
  `,
  scale_bag: `
    <path d="M22 14a10 10 0 0 1 20 0v6H22z" fill="#e8d6b8" stroke="${INK}" stroke-width="3.5"/>
    <rect x="10" y="19" width="44" height="36" rx="12" fill="#237e9c" stroke="${INK}" stroke-width="3.5"/>
    <rect x="10" y="17" width="44" height="30" rx="12" fill="#46bae6" stroke="${INK}" stroke-width="3.5"/>
    <rect x="17" y="17" width="7" height="30" rx="2" fill="#ffd24c" stroke="${INK}" stroke-width="2.5"/>
    <rect x="40" y="17" width="7" height="30" rx="2" fill="#ffd24c" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="8" fill="#fffaf0" stroke="${INK}" stroke-width="2.5"/>
    <path d="M32 32l4-4" stroke="#e85a47" stroke-width="2.8" stroke-linecap="round"/>
  `,
  gear: `
    <g transform="translate(0 2.5)">
      <path d="M27.5 8.5h9l1.8 6.4c1.7.5 3.3 1.2 4.8 2.1l5.6-3.3 6.4 6.4-3.3 5.6c.9 1.5 1.6 3.1 2.1 4.8l6.4 1.8v9l-6.4 1.8c-.5 1.7-1.2 3.3-2.1 4.8l3.3 5.6-6.4 6.4-5.6-3.3c-1.5.9-3.1 1.6-4.8 2.1l-1.8 6.4h-9l-1.8-6.4c-1.7-.5-3.3-1.2-4.8-2.1l-5.6 3.3-6.4-6.4 3.3-5.6c-.9-1.5-1.6-3.1-2.1-4.8L5 36.5v-9l6.4-1.8c.5-1.7 1.2-3.3 2.1-4.8l-3.3-5.6 6.4-6.4 5.6 3.3c1.5-.9 3.1-1.6 4.8-2.1z" fill="#b4e1fa" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    </g>
    <path d="M27.5 8.5h9l1.8 6.4c1.7.5 3.3 1.2 4.8 2.1l5.6-3.3 6.4 6.4-3.3 5.6c.9 1.5 1.6 3.1 2.1 4.8l6.4 1.8v9l-6.4 1.8c-.5 1.7-1.2 3.3-2.1 4.8l3.3 5.6-6.4 6.4-5.6-3.3c-1.5.9-3.1 1.6-4.8 2.1l-1.8 6.4h-9l-1.8-6.4c-1.7-.5-3.3-1.2-4.8-2.1l-5.6 3.3-6.4-6.4 3.3-5.6c-.9-1.5-1.6-3.1-2.1-4.8L5 36.5v-9l6.4-1.8c.5-1.7 1.2-3.3 2.1-4.8l-3.3-5.6 6.4-6.4 5.6 3.3c1.5-.9 3.1-1.6 4.8-2.1z" fill="#ffffff" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="10.2" fill="#32aceb" stroke="${INK}" stroke-width="3.6"/>
    <path d="M24 31a8 8 0 0 1 15-3" fill="none" stroke="#186fa8" stroke-width="2.5" stroke-linecap="round"/>
  `,
  menu_bars: `
    <rect x="12" y="14" width="40" height="9" rx="4.5" fill="${CREAM}" stroke="${INK}" stroke-width="3.2"/>
    <rect x="12" y="27.5" width="40" height="9" rx="4.5" fill="${CREAM}" stroke="${INK}" stroke-width="3.2"/>
    <rect x="12" y="41" width="40" height="9" rx="4.5" fill="${CREAM}" stroke="${INK}" stroke-width="3.2"/>
  `,
  info_i: `
    <circle cx="32" cy="32" r="23" fill="#bddbf7" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="32" cy="32" r="17" fill="#5ea8dc"/>
    <circle cx="32" cy="20" r="3.6" fill="#fffaf0"/>
    <rect x="28.5" y="27.5" width="7" height="17" rx="3.5" fill="#fffaf0"/>
  `,
  plus_orb: `
    <circle cx="32" cy="32" r="23" fill="#8ec83e" stroke="${INK}" stroke-width="3.5"/>
    <path d="M18 22a16 16 0 0 1 18-6" fill="none" stroke="#d9f79e" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M32 20v24M20 32h24" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>
  `,
  coop_party: `
    <circle cx="22" cy="24" r="10.5" fill="#ffe0bd" stroke="${INK}" stroke-width="3.2"/>
    <path d="M12 20c2-7 18-7 20 0" fill="#4a281d"/>
    <path d="M8 49c0-9 6-14 14-14s14 5 14 14z" fill="#39aaf5" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="42" cy="26" r="9.5" fill="#f7d1ab" stroke="${INK}" stroke-width="3.2"/>
    <path d="M33 22c2-7 16-7 18 0" fill="#6e3b24"/>
    <path d="M29 49c0-8 5-13 13-13s13 5 13 13z" fill="#77d426" stroke="${INK}" stroke-width="3.2"/>
    <path d="M32 6l3.2 6.4 7 1-5 5 1.2 7-6.4-3.4-6.4 3.4 1.2-7-5-5 7-1z" fill="#ffd24c" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  `,
  planner: `
    <rect x="12" y="13" width="40" height="44" rx="10" fill="#b5713b" stroke="${INK}" stroke-width="3.5"/>
    <rect x="12" y="11" width="40" height="42" rx="10" fill="#d9975b" stroke="${INK}" stroke-width="3.5"/>
    <rect x="17" y="16" width="30" height="33" rx="5" fill="#fffaf0" stroke="${INK}" stroke-width="2.6"/>
    <rect x="22" y="7" width="20" height="10" rx="4.5" fill="#ffd24c" stroke="${INK}" stroke-width="3"/>
    <path d="M22 27l3.5 3.5 6.5-6.5M22 39l3.5 3.5 6.5-6.5" fill="none" stroke="#489412" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36 28h6M36 40h6" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(46 38) rotate(32)">
      <rect x="-4" y="-13" width="8" height="22" rx="3" fill="#e85a47" stroke="${INK}" stroke-width="2.6"/>
      <polygon points="-4,9 4,9 0,16" fill="#ffe0bd" stroke="${INK}" stroke-width="2.4"/>
    </g>
  `,
  room_switch: `
    <path d="M9 32L32 11l23 21v23H9z" fill="#fff5db" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M5 32Q32 7 59 32L55 36Q32 14 9 36z" fill="#e85a47" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="23" y="34" width="18" height="21" rx="5" fill="#c67832" stroke="${INK}" stroke-width="3"/>
    <circle cx="37" cy="44" r="2.4" fill="#ffd24c"/>
    <circle cx="32" cy="24" r="4.5" fill="#ffe37d" stroke="${INK}" stroke-width="2.4"/>
  `,
  queue_ticket: `
    <g transform="rotate(-10 32 32)">
      <path d="M8 21h48v8a5 5 0 0 0 0 10v8H8v-8a5 5 0 0 0 0-10z" fill="#ffd24c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="11" y="23" width="42" height="6" rx="3" fill="#ffe98f"/>
      <path d="M24 21v26" stroke="${INK}" stroke-width="2.6" stroke-dasharray="4 4"/>
      <path d="M31 35l13-4-4 10-3-3-6 2z" fill="#e85a47" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    </g>
  `,
  xray_scanner: `
    <rect x="8" y="15" width="48" height="36" rx="11" fill="#46bae6" stroke="${INK}" stroke-width="3.5"/>
    <rect x="14" y="21" width="36" height="24" rx="6" fill="#173b33" stroke="#fff5db" stroke-width="2.5"/>
    <rect x="20" y="27" width="24" height="13" rx="4" fill="#7ad92b" stroke="${INK}" stroke-width="2"/>
    <circle cx="32" cy="11" r="6" fill="#ffca4b" stroke="${INK}" stroke-width="3"/>
    <path d="M29 9a4 4 0 0 1 5-1" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
  `,
  pose_heart: `
    <path d="M32 54S10 39 10 23a11.5 11.5 0 0 1 22-4.5A11.5 11.5 0 0 1 54 23c0 16-22 31-22 31z" fill="#e85a47" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M17 22a6.5 6.5 0 0 1 7.5-6" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity="0.85"/>
    <path d="M47 11l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#ffd24c" stroke="${INK}" stroke-width="1.8"/>
  `,
  photo_album: `
    <g transform="rotate(-10 28 32)">
      <rect x="9" y="12" width="34" height="38" rx="6" fill="#e8dac2" stroke="${INK}" stroke-width="3"/>
    </g>
    <g transform="rotate(6 34 32)">
      <rect x="14" y="11" width="40" height="44" rx="8" fill="#fffaf0" stroke="${INK}" stroke-width="3.5"/>
      <rect x="19" y="16" width="30" height="24" rx="4.5" fill="#8bd6f5" stroke="${INK}" stroke-width="2.6"/>
      <path d="M19 40l9-10 7 6 6-7 8 11z" fill="#77d426" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="27" cy="23" r="3.8" fill="#ffd24c"/>
    </g>
  `,
  taxi_next: `
    <rect x="20" y="12" width="22" height="9" rx="4.5" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
    <path d="M11 31l7-11h28l7 11z" fill="#ffe785" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <rect x="7" y="30" width="50" height="19" rx="9" fill="#ffae2b" stroke="${INK}" stroke-width="3.5"/>
    <rect x="15" y="23" width="14" height="7" rx="2.5" fill="#5fd6fa" stroke="${INK}" stroke-width="2"/>
    <rect x="33" y="23" width="14" height="7" rx="2.5" fill="#5fd6fa" stroke="${INK}" stroke-width="2"/>
    <circle cx="19" cy="49" r="6.5" fill="#4a281d" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="45" cy="49" r="6.5" fill="#4a281d" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="19" cy="49" r="2.5" fill="#fffaf0"/>
    <circle cx="45" cy="49" r="2.5" fill="#fffaf0"/>
  `,
  plane_next: `
    <g transform="rotate(-12 32 32)">
      <path d="M8 38l16-6-7-19h9l14 14 14-4c4.5-1 7.5 2.5 5 6.5l-10 10-7 14h-8l3-15-16 4-6 5h-6l3-7-6-4z" fill="#fffaf0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M27 24l13 4" stroke="#3bb5f5" stroke-width="4" stroke-linecap="round"/>
      <circle cx="24" cy="30" r="2" fill="#e85a47"/>
    </g>
  `,
  camera_shutter: `
    <rect x="19" y="11" width="16" height="8" rx="4" fill="#ffca4b" stroke="${INK}" stroke-width="3"/>
    <rect x="8" y="18" width="48" height="35" rx="12" fill="#fff6df" stroke="${INK}" stroke-width="3.5"/>
    <rect x="8" y="29" width="48" height="13" fill="#e85a47" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="32" cy="35" r="12" fill="#fffaf0" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="32" cy="35" r="7.5" fill="#3bb5f5" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="29" cy="32" r="2.6" fill="#ffffff"/>
    <circle cx="48" cy="24" r="3" fill="#489412"/>
  `,
  receipt_seal: `
    <path d="M13 10h36v42l-6-4-6 4-6-4-6 4-6-4-6 4z" fill="#fffaf0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M21 20h20M21 28h15M21 36h11" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="42" cy="40" r="8" fill="#e85a47" stroke="${INK}" stroke-width="2.8"/>
    <path d="M39 40l2.2 2.2 4-4" fill="none" stroke="#fff7e2" stroke-width="2.4" stroke-linecap="round"/>
  `,
  star_gold: `
    <path d="M32 7l7.8 15.8 17.4 2.5-12.6 12.3 3 17.3L32 46.7 16.4 54.9l3-17.3L6.8 25.3l17.4-2.5z" fill="#ffd24c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M32 13l5 10 10 2" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.78"/>
  `,
  star_empty: `
    <path d="M32 7l7.8 15.8 17.4 2.5-12.6 12.3 3 17.3L32 46.7 16.4 54.9l3-17.3L6.8 25.3l17.4-2.5z" fill="#d9c6a5" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  `,
  wax_seal: `
    <circle cx="32" cy="32" r="23" fill="#e85a47" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="32" cy="32" r="16" fill="#c93524" stroke="#ff9d8f" stroke-width="2.5"/>
    <path d="M32 21l3 6.2 6.8 1-4.9 4.8 1.2 6.8L32 36.6l-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" fill="#fff7e2" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
  `,
  close_x: `
    <path d="M18 18l28 28M46 18L18 46" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>
  `,
  trash: `
    <path d="M14 18h36M24 18v-5h16v5" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M17 18l3 36h24l3-36z" fill="#e8edf0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M26 26v20M32 26v20M38 26v20" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  `,
  check: `
    <circle cx="32" cy="32" r="24" fill="#77d426" stroke="${INK}" stroke-width="3.5"/>
    <path d="M20 33l8 8 16-16" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  warning_triangle: `
    <path d="M32 10L56 52H8z" fill="#ffd24c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M32 24v13" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="32" cy="44" r="3" fill="${INK}"/>
  `,
  bonk_fist: `
    <rect x="14" y="20" width="36" height="28" rx="12" fill="#ffab2e" stroke="${INK}" stroke-width="3.5"/>
    <path d="M24 20v12M32 20v12M40 20v12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path d="M10 14l7 5M54 14l-7 5M32 8v7" stroke="#e85a47" stroke-width="3.5" stroke-linecap="round"/>
  `,
  shirt_layer: `
    <path d="M20 14h24l12 14-8 8-4-4v20H20V32l-4 4-8-8z" fill="#39aaf5" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M25 14l7 8 7-8" fill="#fffaf0" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  `,
  security_shield: `
    <path d="M32 9l20 8v14c0 13-8 21-20 25-12-4-20-12-20-25V17z" fill="#39aaf5" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M24 31l6 6 11-11" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  mic_on: `
    <rect x="24" y="10" width="16" height="26" rx="8" fill="#77d426" stroke="${INK}" stroke-width="3.5"/>
    <path d="M16 30a16 16 0 0 0 32 0M32 46v8M22 54h20" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
  `,
  mic_off: `
    <rect x="24" y="10" width="16" height="26" rx="8" fill="#d9c6a5" stroke="${INK}" stroke-width="3.5"/>
    <path d="M16 30a16 16 0 0 0 32 0M32 46v8M22 54h20M14 14l36 36" fill="none" stroke="#e85a47" stroke-width="4" stroke-linecap="round"/>
  `,
  speaker: `
    <path d="M12 25h11l14-11v36L23 39H12z" fill="#ffab2e" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M44 23a12 12 0 0 1 0 18M49 17a20 20 0 0 1 0 30" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
  `,
  music: `
    <path d="M24 44V16l24-4v28" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="19" cy="45" r="7" fill="#e85a47" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="43" cy="41" r="7" fill="#ffab2e" stroke="${INK}" stroke-width="3.2"/>
  `,
  sparkle: `
    <path d="M32 8l5 17 17 5-17 5-5 17-5-17-17-5 17-5z" fill="#ffd24c" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
  `,
};

export function uiIcon(name: UiIconName, size = 28): string {
  const pngUrl = PROP_PNG_ICONS[name];
  if (pngUrl) {
    return `<img class="ui-icon-img" src="${pngUrl}" width="${size}" height="${size}" alt="" draggable="false" />`;
  }
  const body = ICON_BODY[name] ?? '';
  return `<svg class="game-svg-icon" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;
}
