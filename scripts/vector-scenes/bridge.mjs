import { INK, linGrad, vectorBushCluster, vectorCloud, wrapSvg } from './shared.mjs';

function drawStoneHand(isRight) {
  const tx = isRight ? 'translate(860 0) scale(-1 1)' : '';
  return `
  <g ${tx ? `transform="${tx}"` : ''}>
    <!-- Cánh tay khổng lồ vươn từ vách núi -->
    <path d="M-20 555 L178 355 L385 425 L220 680 L-20 680 Z" fill="url(#stoneBase)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M18 655 L175 495 L235 530 L105 675 Z" fill="#9a8c78" opacity="0.55"/>

    <!-- 4 ngón tay đá khổng lồ với khối 3D & đốt ngón rõ ràng -->
    <path d="M168 388 C154 235 162 152 192 148 C218 145 232 208 234 344 Z" fill="url(#stoneLight)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M225 344 C222 154 235 76 268 74 C300 72 312 148 302 336 Z" fill="url(#stoneLight)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M294 338 C304 134 322 52 358 54 C394 56 396 142 378 346 Z" fill="url(#stoneLight)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M370 358 C392 168 416 98 448 106 C480 114 474 202 436 380 Z" fill="url(#stoneLight)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>

    <!-- Mảng bóng đổ cạnh bên từng ngón tạo độ khối điêu khắc -->
    <path d="M204 156 C220 164 226 230 226 338 L210 338 C210 232 204 176 198 158 Z" fill="#a89a85" opacity="0.55"/>
    <path d="M280 82 C298 92 304 174 294 332 L278 332 C286 184 282 104 274 84 Z" fill="#a89a85" opacity="0.55"/>
    <path d="M368 62 C386 72 388 168 372 340 L356 340 C370 180 370 84 360 64 Z" fill="#a89a85" opacity="0.55"/>
    <path d="M452 114 C468 126 462 218 428 374 L414 372 C446 226 452 134 444 114 Z" fill="#a89a85" opacity="0.55"/>

    <!-- Nếp đốt & vết nứt cổ kính trên thân ngón -->
    <g stroke="#706658" stroke-width="3.5" fill="none" stroke-linecap="round">
      <path d="M174 242 Q196 238 214 244"/>
      <path d="M238 196 Q266 190 288 198 M240 264 Q264 260 284 266"/>
      <path d="M318 184 Q348 178 374 186 M314 258 Q344 252 368 260"/>
      <path d="M396 220 Q424 216 446 224"/>
      <path d="M266 144 L274 172 M344 128 L336 164 L348 198 M422 174 L412 208"/>
    </g>

    <!-- Lòng bàn tay & cổ tay nâng cầu -->
    <path d="M168 368 C210 318 390 322 468 395 L536 472 C466 565 305 568 184 480 Z" fill="url(#stoneBase)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <!-- Ngón cái to khỏe đỡ lan can -->
    <path d="M430 432 C472 308 504 242 544 252 C584 262 586 354 522 472 Z" fill="url(#stoneLight)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M488 338 Q522 332 546 346 M514 374 L498 408" stroke="#706658" stroke-width="3.5" fill="none" stroke-linecap="round"/>

    <!-- Thảm rêu xanh non hữu cơ phủ mềm trên ngọn đá (gợn sóng rủ tự nhiên thay vì hình móng tay) -->
    <path d="M160 186 C158 156 176 142 195 144 C214 146 228 164 226 190 C216 178 205 198 195 186 C184 202 170 176 160 186 Z" fill="#7ad938" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M232 126 C228 84 250 68 272 70 C296 72 310 92 306 130 C292 114 282 138 268 122 C256 140 242 112 232 126 Z" fill="#8be841" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M310 112 C310 66 334 48 360 50 C388 52 400 76 394 114 C380 96 368 122 352 104 C338 122 324 96 310 112 Z" fill="#8be841" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M396 154 C402 110 426 96 450 102 C472 108 480 132 468 164 C456 148 442 168 430 152 C418 166 406 144 396 154 Z" fill="#7ad938" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M498 302 C504 256 528 242 552 250 C572 258 578 286 566 314 C554 298 540 318 528 302 C516 316 506 294 498 302 Z" fill="#8be841" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>

    <!-- Rêu & bụi dương xỉ bồng bềnh quanh lòng bàn tay đá -->
    <path d="M174 416 C188 378 232 372 260 392 C292 364 344 368 372 396 C406 376 452 388 470 428 C462 454 426 454 402 442 C376 462 332 458 304 442 C272 464 226 458 206 438 C192 448 176 436 174 416 Z" fill="#6fd12a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M214 402 Q278 380 344 404 M376 402 Q418 390 450 416" fill="none" stroke="#c3ff70" stroke-width="6" stroke-linecap="round"/>

    <!-- Dây leo rủ mềm kèm lá tim xanh bóng -->
    <path d="M222 444 C214 508 238 552 224 618 M316 448 C308 498 326 538 316 592 M424 448 C416 520 438 564 426 632" fill="none" stroke="#367a17" stroke-width="4.5" stroke-linecap="round"/>
    ${[
      [212, 476, -25],
      [232, 514, 22],
      [216, 556, -20],
      [234, 594, 18],
      [308, 486, -24],
      [324, 528, 24],
      [310, 566, -18],
      [416, 488, -22],
      [434, 532, 24],
      [418, 576, -20],
      [432, 610, 18],
    ]
      .map(
        ([lx, ly, lr]) =>
          `<ellipse cx="${lx}" cy="${ly}" rx="13" ry="7.5" transform="rotate(${lr} ${lx} ${ly})" fill="#8be841" stroke="${INK}" stroke-width="3"/>`,
      )
      .join('')}
  </g>`;
}

export function buildBridgePieces() {
  return [
    // 1. Tầng 0: Bầu trời bình minh Bà Nà Hills rực rỡ
    {
      name: 'bridge_sky_sunrise',
      w: 1920,
      h: 1080,
      svg: wrapSvg(
        1920,
        1080,
        linGrad('bnSky', '0%', '0%', '0%', '100%', [
          ['0%', '#62c4ff'],
          ['42%', '#a8e4ff'],
          ['75%', '#fff0c4'],
          ['100%', '#ffd79a'],
        ]),
        `
        <rect width="1920" height="1080" fill="url(#bnSky)"/>
        <circle cx="960" cy="410" r="145" fill="#fff6bd" opacity="0.58"/>
        <circle cx="960" cy="410" r="82" fill="#fffbe6" opacity="0.88"/>
        ${vectorCloud(260, 180, 1.05)}
        ${vectorCloud(650, 130, 0.85, '#fffaf0')}
        ${vectorCloud(1270, 145, 0.92)}
        ${vectorCloud(1670, 195, 1.08, '#fffaf0')}
        `,
      ),
    },

    // 2. Tầng 4: Dãy núi Bà Nà xanh lam sương xa
    {
      name: 'bridge_mountains_far',
      w: 1920,
      h: 620,
      svg: wrapSvg(
        1920,
        620,
        linGrad('farMtn', '0%', '0%', '0%', '100%', [
          ['0%', '#8fd1c4'],
          ['100%', '#5ca49e'],
        ]),
        `
        <path d="M0 245 Q240 120 490 220 T960 265 T1460 190 T1920 225 L1920 620 L0 620 Z" fill="url(#farMtn)" opacity="0.86"/>
        <path d="M0 320 Q360 220 720 300 T1380 285 T1920 295 L1920 620 L0 620 Z" fill="#6db892" opacity="0.72"/>
        `,
      ),
    },

    // 3. Tầng 7: Hai sườn rừng xanh mướt phong cách cỏ cây 35100cfd
    {
      name: 'bridge_mountains_near',
      w: 1920,
      h: 620,
      svg: wrapSvg(
        1920,
        620,
        linGrad('nearHill', '0%', '0%', '0%', '100%', [
          ['0%', '#7ad938'],
          ['100%', '#3f961b'],
        ]),
        `
        <path d="M0 190 Q240 140 520 290 L520 620 L0 620 Z" fill="url(#nearHill)" stroke="${INK}" stroke-width="4"/>
        <path d="M1920 190 Q1680 140 1400 290 L1400 620 L1920 620 Z" fill="url(#nearHill)" stroke="${INK}" stroke-width="4"/>
        ${vectorBushCluster(115, 290, 1.35)}
        ${vectorBushCluster(310, 345, 1.15)}
        ${vectorBushCluster(1805, 290, 1.35)}
        ${vectorBushCluster(1610, 345, 1.15)}
        `,
      ),
    },

    // 4. Tầng 12: Dây cáp treo chéo (-50, 484) -> (1970, 14)
    {
      name: 'bridge_cable_wire',
      w: 1920,
      h: 560,
      svg: wrapSvg(
        1920,
        560,
        '',
        `
        <line x1="-50" y1="484" x2="1970" y2="14" stroke="#4a251b" stroke-width="5"/>
        <line x1="-50" y1="482" x2="1970" y2="12" stroke="#ffe5a3" stroke-width="1.5" opacity="0.65"/>
        `,
      ),
    },

    // 5. Tầng 14: Cabin cáp treo đỏ & vàng bóng bẩy
    {
      name: 'bridge_cabin_red',
      w: 120,
      h: 120,
      svg: wrapSvg(
        120,
        120,
        linGrad('cabRed', '0%', '0%', '0%', '100%', [
          ['0%', '#ff7a6b'],
          ['100%', '#d9372b'],
        ]),
        `
        <circle cx="60" cy="10" r="5" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
        <path d="M60 14 V38 M42 38 H78" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <rect x="24" y="38" width="72" height="58" rx="18" fill="url(#cabRed)" stroke="${INK}" stroke-width="4.5"/>
        <rect x="33" y="48" width="54" height="24" rx="8" fill="#82dcff" stroke="${INK}" stroke-width="3"/>
        <line x1="60" y1="48" x2="60" y2="72" stroke="${INK}" stroke-width="3"/>
        <path d="M36 44 H84" stroke="#ffd2c9" stroke-width="4" stroke-linecap="round"/>
        `,
      ),
    },
    {
      name: 'bridge_cabin_gold',
      w: 120,
      h: 120,
      svg: wrapSvg(
        120,
        120,
        linGrad('cabGold', '0%', '0%', '0%', '100%', [
          ['0%', '#ffe26a'],
          ['100%', '#f29a24'],
        ]),
        `
        <circle cx="60" cy="10" r="5" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
        <path d="M60 14 V38 M42 38 H78" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <rect x="24" y="38" width="72" height="58" rx="18" fill="url(#cabGold)" stroke="${INK}" stroke-width="4.5"/>
        <rect x="33" y="48" width="54" height="24" rx="8" fill="#82dcff" stroke="${INK}" stroke-width="3"/>
        <line x1="60" y1="48" x2="60" y2="72" stroke="${INK}" stroke-width="3"/>
        <path d="M36 44 H84" stroke="#fff8c4" stroke-width="4" stroke-linecap="round"/>
        `,
      ),
    },

    // 6. Tầng 20: Hai bàn tay đá rêu phong đối xứng trái & phải
    {
      name: 'bridge_stone_hand_left',
      w: 860,
      h: 680,
      svg: wrapSvg(
        860,
        680,
        [
          linGrad('stoneLight', '0%', '0%', '100%', '100%', [
            ['0%', '#f0e8da'],
            ['60%', '#cfc3b0'],
            ['100%', '#afa18c'],
          ]),
          linGrad('stoneBase', '0%', '0%', '100%', '100%', [
            ['0%', '#dfd3c1'],
            ['100%', '#9e907b'],
          ]),
        ].join(''),
        drawStoneHand(false),
      ),
    },
    {
      name: 'bridge_stone_hand_right',
      w: 860,
      h: 680,
      svg: wrapSvg(
        860,
        680,
        [
          linGrad('stoneLight', '0%', '0%', '100%', '100%', [
            ['0%', '#f0e8da'],
            ['60%', '#cfc3b0'],
            ['100%', '#afa18c'],
          ]),
          linGrad('stoneBase', '0%', '0%', '100%', '100%', [
            ['0%', '#dfd3c1'],
            ['100%', '#9e907b'],
          ]),
        ].join(''),
        drawStoneHand(true),
      ),
    },

    // 7. Tầng 28: Mặt cầu lát gỗ vàng ấm phối cảnh tụ trung tâm (712..1080 trong world => 217..585 local)
    {
      name: 'bridge_deck',
      w: 1920,
      h: 600,
      svg: wrapSvg(
        1920,
        600,
        linGrad('deckG', '0%', '0%', '0%', '100%', [
          ['0%', '#ffd275'],
          ['50%', '#e89d45'],
          ['100%', '#be6f26'],
        ]),
        `
        <rect x="0" y="217" width="1920" height="383" fill="url(#deckG)" stroke="${INK}" stroke-width="5"/>
        <!-- Nan ván gỗ phối cảnh hội tụ -->
        <g stroke="#7c4215" stroke-width="3.5" opacity="0.55">
          ${Array.from({ length: 29 }, (_, idx) => {
            const i = idx - 14;
            return `<line x1="${960 + i * 74}" y1="217" x2="${960 + i * 168}" y2="600"/>`;
          }).join('')}
        </g>
        <!-- Đường ánh sáng ngang mặt cầu -->
        <line x1="0" y1="223" x2="1920" y2="223" stroke="#fff3be" stroke-width="5" opacity="0.65"/>
        <rect x="0" y="532" width="1920" height="68" fill="#8f4f1c" stroke="${INK}" stroke-width="5"/>
        `,
      ),
    },

    // 8. Tầng 32: Hệ lan can mạ vàng sáng bóng
    {
      name: 'bridge_gold_railing',
      w: 1920,
      h: 640,
      svg: wrapSvg(
        1920,
        640,
        linGrad('goldBar', '0%', '0%', '0%', '100%', [
          ['0%', '#fff5ad'],
          ['48%', '#f7c23e'],
          ['100%', '#c98512'],
        ]),
        `
        <!-- Lan can phía sau trung tâm (x:720..1200, y:172..248) -->
        <g stroke="${INK}" stroke-width="11" stroke-linecap="round">
          ${Array.from({ length: 13 }, (_, i) => {
            const bx = 740 + i * 36;
            return `<line x1="${bx}" y1="172" x2="${bx}" y2="248"/>`;
          }).join('')}
          <line x1="720" y1="172" x2="1200" y2="172"/>
          <line x1="720" y1="248" x2="1200" y2="248"/>
        </g>
        <g stroke="url(#goldBar)" stroke-width="6" stroke-linecap="round">
          ${Array.from({ length: 13 }, (_, i) => {
            const bx = 740 + i * 36;
            return `<line x1="${bx}" y1="172" x2="${bx}" y2="248"/>`;
          }).join('')}
          <line x1="720" y1="172" x2="1200" y2="172"/>
          <line x1="720" y1="248" x2="1200" y2="248"/>
        </g>

        <!-- Lan can trái chéo phối cảnh: (720,172) -> (-10, 320) & chân (720,254) -> (-10, 520) -->
        <!-- Trụ chéo trái -->
        <g stroke="${INK}" stroke-width="13" stroke-linecap="round">
          <line x1="720" y1="172" x2="-10" y2="318"/>
          <line x1="720" y1="248" x2="-10" y2="512"/>
          ${[0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 0.96]
            .map((t) => {
              const x = 720 - t * 730;
              const y1 = 172 + t * 146;
              const y2 = 248 + t * 264;
              return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>`;
            })
            .join('')}
        </g>
        <g stroke="url(#goldBar)" stroke-width="7" stroke-linecap="round">
          <line x1="720" y1="172" x2="-10" y2="318"/>
          <line x1="720" y1="248" x2="-10" y2="512"/>
          ${[0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 0.96]
            .map((t) => {
              const x = 720 - t * 730;
              const y1 = 172 + t * 146;
              const y2 = 248 + t * 264;
              return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>`;
            })
            .join('')}
        </g>

        <!-- Lan can phải chéo phối cảnh -->
        <g stroke="${INK}" stroke-width="13" stroke-linecap="round">
          <line x1="1200" y1="172" x2="1930" y2="318"/>
          <line x1="1200" y1="248" x2="1930" y2="512"/>
          ${[0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 0.96]
            .map((t) => {
              const x = 1200 + t * 730;
              const y1 = 172 + t * 146;
              const y2 = 248 + t * 264;
              return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>`;
            })
            .join('')}
        </g>
        <g stroke="url(#goldBar)" stroke-width="7" stroke-linecap="round">
          <line x1="1200" y1="172" x2="1930" y2="318"/>
          <line x1="1200" y1="248" x2="1930" y2="512"/>
          ${[0.14, 0.28, 0.42, 0.56, 0.7, 0.84, 0.96]
            .map((t) => {
              const x = 1200 + t * 730;
              const y1 = 172 + t * 146;
              const y2 = 248 + t * 264;
              return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>`;
            })
            .join('')}
        </g>
        `,
      ),
    },

    // 9. Tầng 36: 6 bồn đá hoa cúc tím Lobelia & hoa kem vàng dọc lan can
    {
      name: 'bridge_flower_planters',
      w: 1920,
      h: 640,
      svg: wrapSvg(
        1920,
        640,
        '',
        [
          { x: 118, y: 492, s: 1.05, flip: 1 },
          { x: 355, y: 392, s: 0.78, flip: 1 },
          { x: 560, y: 308, s: 0.54, flip: 1 },
          { x: 1802, y: 492, s: 1.05, flip: -1 },
          { x: 1565, y: 392, s: 0.78, flip: -1 },
          { x: 1360, y: 308, s: 0.54, flip: -1 },
        ]
          .map(
            (b) => `
          <g transform="translate(${b.x} ${b.y}) scale(${b.s * b.flip} ${b.s})">
            <ellipse cx="0" cy="48" rx="108" ry="18" fill="#4a251b" opacity="0.24"/>
            <!-- Khung chậu đá phối cảnh -->
            <polygon points="-98,0 98,0 84,48 -84,48" fill="#cfc1ae" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
            <rect x="-106" y="-14" width="212" height="20" rx="8" fill="#e8dcc8" stroke="${INK}" stroke-width="4.5"/>
            <!-- Tán lá xanh bóng -->
            <path d="M-88 -14 C-92 -42 -48 -54 -24 -38 C-4 -62 34 -58 50 -36 C78 -48 98 -32 88 -14 Z" fill="#63bf28" stroke="${INK}" stroke-width="4"/>
            <!-- Hoa cúc tím & vàng kem -->
            <circle cx="-54" cy="-24" r="14" fill="#a283f5" stroke="${INK}" stroke-width="3"/>
            <circle cx="-54" cy="-24" r="5" fill="#fff294"/>
            <circle cx="-12" cy="-36" r="15" fill="#fff7d6" stroke="${INK}" stroke-width="3"/>
            <circle cx="-12" cy="-36" r="5" fill="#ffae2b"/>
            <circle cx="28" cy="-28" r="14" fill="#b497ff" stroke="${INK}" stroke-width="3"/>
            <circle cx="28" cy="-28" r="5" fill="#fff294"/>
            <circle cx="62" cy="-20" r="12" fill="#ffd966" stroke="${INK}" stroke-width="3"/>
            <circle cx="62" cy="-20" r="4" fill="#ff7340"/>
          </g>
        `,
          )
          .join(''),
      ),
    },
  ];
}
