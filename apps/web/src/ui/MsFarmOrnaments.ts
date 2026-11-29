/**
 * Thủ công M's Farm carved wood ornaments, vine flourishes (∿▲▼▲∿),
 * rainbow celebration headers, sage grass bases & mini chibi mascots.
 */

const INK = '#4a251b';

export function msVineFlourishSvg(width = 96): string {
  const height = Math.round((width / 96) * 20);
  return `<svg class="ms-vine-flourish" width="${width}" height="${height}" viewBox="0 0 96 20" fill="none" aria-hidden="true">
    <path d="M4 10 C12 2, 20 18, 28 10 C32 6, 36 14, 40 10 L44 5 L48 15 L52 5 L56 10 C60 14, 64 6, 68 10 C76 18, 84 2, 92 10" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="48" cy="10" r="2.6" fill="#ffe5aa" stroke="${INK}" stroke-width="2"/>
  </svg>`;
}

export function msRainbowHeaderSvg(title: string): string {
  return `
    <div class="ms-rainbow-stage">
      <svg class="ms-rainbow-arc" viewBox="0 0 380 120" fill="none" aria-hidden="true">
        <!-- Cầu vồng pastel M's Farm -->
        <path d="M44 106 A146 102 0 0 1 336 106" stroke="#e5595d" stroke-width="15" stroke-linecap="round"/>
        <path d="M58 106 A132 90 0 0 1 322 106" stroke="#f7b24d" stroke-width="13" stroke-linecap="round"/>
        <path d="M71 106 A119 78 0 0 1 309 106" stroke="#ffe568" stroke-width="12" stroke-linecap="round"/>
        <path d="M84 106 A106 66 0 0 1 296 106" stroke="#8ec83e" stroke-width="11" stroke-linecap="round"/>
        <path d="M97 106 A93 55 0 0 1 283 106" stroke="#6db6e6" stroke-width="10" stroke-linecap="round"/>
        <!-- Đường viền mực nâu ngoài cầu vồng -->
        <path d="M36 106 A154 109 0 0 1 344 106" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Đám mây kem hai bên -->
        <g>
          <path d="M24 106 C14 106 10 95 18 88 C16 74 34 66 48 75 C58 64 80 70 82 86 C94 86 98 102 86 106 Z" fill="#fbf2dd" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M294 106 C282 106 282 88 295 85 C298 69 320 64 330 76 C344 68 362 77 360 91 C370 95 366 106 354 106 Z" fill="#fbf2dd" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
        </g>
        <!-- Ngôi sao lấp lánh -->
        <path d="M190 12 L193 20 L201 22 L193 25 L190 33 L187 25 L179 22 L187 20 Z" fill="#ffe5aa" stroke="${INK}" stroke-width="2.2"/>
        <path d="M116 32 L118 37 L123 39 L118 41 L116 46 L114 41 L109 39 L114 37 Z" fill="#ffe5aa" stroke="${INK}" stroke-width="2"/>
        <path d="M266 32 L268 37 L273 39 L268 41 L266 46 L264 41 L259 39 L264 37 Z" fill="#ffe5aa" stroke="${INK}" stroke-width="2"/>
      </svg>
      <div class="ms-coral-banner">
        <span class="ms-banner-fold left" aria-hidden="true"></span>
        <span class="ms-banner-title">${title}</span>
        <span class="ms-banner-fold right" aria-hidden="true"></span>
      </div>
    </div>
  `;
}

export function msGrassHillsSvg(): string {
  return `
    <svg class="ms-grass-hills" viewBox="0 0 560 54" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 32 Q70 8 145 24 T295 20 T440 24 T560 18 L560 54 L0 54 Z" fill="#93aa7e" stroke="${INK}" stroke-width="3"/>
      <path d="M0 40 Q95 16 190 34 T385 28 T560 36 L560 54 L0 54 Z" fill="#c5ca82" stroke="${INK}" stroke-width="3"/>
      <!-- Bông hoa nhỏ & chồi cỏ -->
      <circle cx="52" cy="36" r="5" fill="#fbf2dd" stroke="${INK}" stroke-width="2"/>
      <circle cx="52" cy="36" r="2" fill="#e5595d"/>
      <circle cx="496" cy="34" r="5" fill="#fbf2dd" stroke="${INK}" stroke-width="2"/>
      <circle cx="496" cy="34" r="2" fill="#ffde37"/>
    </svg>
  `;
}

export function msMiniMascotSvg(): string {
  return `
    <svg class="ms-mini-mascot" width="94" height="96" viewBox="0 0 94 96" fill="none" aria-hidden="true">
      <!-- Bóng cỏ rêu đứng trên gờ gỗ -->
      <ellipse cx="47" cy="87" rx="28" ry="6" fill="rgba(88,43,38,0.28)"/>
      <!-- Chân nhỏ -->
      <rect x="35" y="70" width="9" height="14" rx="4" fill="#fed7b2" stroke="${INK}" stroke-width="2.8"/>
      <rect x="49" y="70" width="9" height="14" rx="4" fill="#fed7b2" stroke="${INK}" stroke-width="2.8"/>
      <ellipse cx="39" cy="84" rx="7" ry="4" fill="#864a32" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="54" cy="84" rx="7" ry="4" fill="#864a32" stroke="${INK}" stroke-width="2.5"/>
      <!-- Yếm denim & khăn đỏ -->
      <rect x="30" y="48" width="34" height="26" rx="11" fill="#709eb9" stroke="${INK}" stroke-width="3"/>
      <path d="M35 48 L47 59 L59 48 Z" fill="#e5595d" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <!-- Vali mini tay cầm -->
      <rect x="61" y="54" width="22" height="19" rx="5" fill="#e5595d" stroke="${INK}" stroke-width="2.8"/>
      <path d="M68 54 L68 49 L76 49 L76 54" stroke="${INK}" stroke-width="2.5"/>
      <!-- Đầu Chibi 3/4 -->
      <circle cx="46" cy="31" r="21" fill="#fed7b2" stroke="${INK}" stroke-width="3"/>
      <!-- Tai C -->
      <circle cx="25" cy="33" r="5" fill="#fed7b2" stroke="${INK}" stroke-width="2.6"/>
      <!-- Tóc vàng mật ong -->
      <path d="M25 27 C24 10, 68 8, 67 27 C60 18, 48 24, 42 17 C36 24, 30 22, 25 27 Z" fill="#ffde37" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- Mũ nghiêng -->
      <ellipse cx="45" cy="14" rx="18" ry="6.5" transform="rotate(-10 45 14)" fill="#bf7a6b" stroke="${INK}" stroke-width="2.8"/>
      <path d="M32 14 C35 3, 55 3, 57 14 Z" transform="rotate(-10 45 14)" fill="#bf7a6b" stroke="${INK}" stroke-width="2.8"/>
      <!-- Mắt to lấp lánh + má hồng -->
      <ellipse cx="38" cy="33" rx="4.2" ry="5.2" fill="${INK}"/>
      <ellipse cx="55" cy="33" rx="4.2" ry="5.2" fill="${INK}"/>
      <circle cx="36.5" cy="31" r="1.6" fill="#fff"/>
      <circle cx="53.5" cy="31" r="1.6" fill="#fff"/>
      <ellipse cx="31" cy="39" rx="4.2" ry="2.6" fill="#f19785" opacity="0.8"/>
      <ellipse cx="60" cy="39" rx="4.2" ry="2.6" fill="#f19785" opacity="0.8"/>
      <path d="M43 41 Q46.5 45 50 41" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
    </svg>
  `;
}

export function msPeekCharacterSvg(side: 'left' | 'right'): string {
  const isLeft = side === 'left';
  const hatColor = isLeft ? '#bf7a6b' : '#8ec83e';
  const hairColor = isLeft ? '#ffde37' : '#582b26';
  const scarfColor = isLeft ? '#e5595d' : '#f7b24d';
  const flipTransform = isLeft ? 'rotate(-10 44 48)' : 'rotate(10 44 48)';
  return `
    <svg class="ms-peek-char ${side}" width="88" height="92" viewBox="0 0 88 92" fill="none" aria-hidden="true">
      <g transform="${flipTransform}">
        <rect x="26" y="56" width="36" height="32" rx="12" fill="#709eb9" stroke="${INK}" stroke-width="3.2"/>
        <path d="M31 56 L44 68 L57 56 Z" fill="${scarfColor}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="44" cy="37" r="23" fill="#fed7b2" stroke="${INK}" stroke-width="3.2"/>
        <path d="M21 32 C22 14, 67 14, 67 32 C58 23, 47 29, 41 21 C34 28, 28 26, 21 32 Z" fill="${hairColor}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="44" cy="17" rx="19" ry="7" fill="${hatColor}" stroke="${INK}" stroke-width="3"/>
        <path d="M31 16 C34 5, 54 5, 57 16 Z" fill="${hatColor}" stroke="${INK}" stroke-width="3"/>
        <ellipse cx="36" cy="40" rx="4.5" ry="5.5" fill="${INK}"/>
        <ellipse cx="52" cy="40" rx="4.5" ry="5.5" fill="${INK}"/>
        <circle cx="34.5" cy="38" r="1.8" fill="#fff"/>
        <circle cx="50.5" cy="38" r="1.8" fill="#fff"/>
        <ellipse cx="29" cy="46" rx="4.8" ry="3" fill="#f19785" opacity="0.85"/>
        <ellipse cx="59" cy="46" rx="4.8" ry="3" fill="#f19785" opacity="0.85"/>
        <path d="M40 47 Q44 52 48 47" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
      </g>
    </svg>
  `;
}
