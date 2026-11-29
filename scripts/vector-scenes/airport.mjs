import { INK, linGrad, monsteraLeaf, vectorCloud, wrapSvg } from './shared.mjs';

export function buildAirportPieces() {
  return [
    // 1. Tầng 0: Bầu trời trong sáng, đài kiểm soát, nhà ga mái ngói, hàng dừa & đường băng Nội Bài
    {
      name: 'airport_sky_runway',
      w: 1920,
      h: 1080,
      svg: wrapSvg(
        1920,
        1080,
        [
          linGrad('apSky', '0%', '0%', '0%', '100%', [
            ['0%', '#62c8ff'],
            ['44%', '#b3e9ff'],
            ['75%', '#fff3cb'],
            ['100%', '#fce2a9'],
          ]),
          linGrad('tarmacG', '0%', '0%', '0%', '100%', [
            ['0%', '#aebac2'],
            ['100%', '#8b99a3'],
          ]),
        ].join(''),
        `
        <rect width="1920" height="1080" fill="url(#apSky)"/>
        ${vectorCloud(260, 175, 1.0)}
        ${vectorCloud(740, 145, 0.85, '#fffdf5')}
        ${vectorCloud(1190, 195, 1.05)}
        ${vectorCloud(1690, 150, 0.9, '#fffdf5')}

        <!-- Dãy đồi xa mềm mại -->
        <path d="M0 530 Q340 465 680 518 T1380 500 T1920 490 L1920 620 L0 620 Z" fill="#9fd994" opacity="0.75"/>

        <!-- Đài kiểm soát không lưu bên trái giữa kính -->
        <g transform="translate(475 250)">
          <rect x="34" y="96" width="52" height="225" fill="#fff6e0" stroke="${INK}" stroke-width="4"/>
          <polygon points="10,96 110,96 122,52 -2,52" fill="#d9eef8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="-8,52 60,26 128,52" fill="#e86f46" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <rect x="57" y="4" width="6" height="24" fill="${INK}"/>
          <circle cx="60" cy="4" r="5" fill="#ff574d" stroke="${INK}" stroke-width="2.5"/>
        </g>

        <!-- Cụm nhà ga phụ mái ngói đỏ -->
        <g transform="translate(210 420)">
          <rect x="20" y="60" width="230" height="120" fill="#ffefca" stroke="${INK}" stroke-width="4"/>
          <polygon points="4,64 135,4 266,64" fill="#e86b43" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        </g>

        <!-- Đường băng tarmac -->
        <rect x="0" y="555" width="1920" height="225" fill="url(#tarmacG)" stroke="${INK}" stroke-width="3.5"/>
        <line x1="0" y1="628" x2="1920" y2="628" stroke="#fff7d6" stroke-width="6" stroke-dasharray="42 28"/>

        <!-- Hàng cọ nhiệt đới xanh tươi bên ngoài -->
        ${[110, 390, 590, 1480, 1790]
          .map(
            (px) => `
          <g transform="translate(${px} 465)">
            <path d="M0 105 Q6 55 -2 12" stroke="#8e542e" stroke-width="11" stroke-linecap="round"/>
            <path d="M-2 12 C-34 -8 -54 8 -58 22 C-34 14 -14 14 -2 12 Z" fill="#63bf28" stroke="${INK}" stroke-width="3"/>
            <path d="M-2 12 C32 -12 56 6 60 22 C34 14 12 14 -2 12 Z" fill="#7ce034" stroke="${INK}" stroke-width="3"/>
            <path d="M-2 12 C-24 -28 2 -38 22 -24 C10 -8 4 2 -2 12 Z" fill="#8be841" stroke="${INK}" stroke-width="3"/>
          </g>
        `,
          )
          .join('')}
        `,
      ),
    },

    // 2. Tầng 10: Máy bay thương mại bay mượt sau khung kính
    {
      name: 'airport_airplane_jet',
      w: 380,
      h: 220,
      svg: wrapSvg(
        380,
        220,
        linGrad('planeBody', '0%', '0%', '0%', '100%', [
          ['0%', '#ffffff'],
          ['75%', '#eaf4fa'],
          ['100%', '#c0d6e4'],
        ]),
        `
        <g transform="rotate(-11 190 110)">
          <!-- Đuôi đứng -->
          <polygon points="56,112 24,48 64,48 104,112" fill="#3aaef2" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <!-- Cánh xa -->
          <polygon points="182,102 152,58 192,58 232,102" fill="#d4e6f2" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <!-- Thân máy bay -->
          <path d="M52 114 C52 96 105 92 260 92 C312 92 346 106 346 122 C346 138 308 144 252 144 L86 144 C56 144 52 130 52 114 Z" fill="url(#planeBody)" stroke="${INK}" stroke-width="5"/>
          <!-- Kính buồng lái + cửa sổ -->
          <path d="M298 102 C316 104 328 110 330 117 L296 117 Z" fill="#46bae6" stroke="${INK}" stroke-width="3"/>
          ${[138, 162, 186, 210, 234, 258, 280]
            .map(
              (wx) => `<circle cx="${wx}" cy="116" r="6" fill="#70d3fa" stroke="${INK}" stroke-width="2.5"/>`,
            )
            .join('')}
          <!-- Đường sơn xanh dọc thân -->
          <line x1="78" y1="128" x2="316" y2="128" stroke="#3aaef2" stroke-width="6" stroke-linecap="round"/>
          <!-- Cánh gần + động cơ -->
          <polygon points="175,134 114,178 160,178 236,134" fill="#f7fcff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <ellipse cx="182" cy="156" rx="22" ry="11" fill="#ff8f3d" stroke="${INK}" stroke-width="3.5"/>
        </g>
        `,
      ),
    },

    // 3. Tầng 20: Khung sảnh ga Nội Bài (vòm trần gỗ, cột kem, cửa kính đục trong suốt, sàn gạch sáng)
    {
      name: 'airport_terminal_shell',
      w: 1920,
      h: 1080,
      svg: wrapSvg(
        1920,
        1080,
        [
          linGrad('archWood', '0%', '0%', '0%', '100%', [
            ['0%', '#d98f54'],
            ['100%', '#a55d2b'],
          ]),
          linGrad('apCol', '0%', '0%', '100%', '0%', [
            ['0%', '#fff8e8'],
            ['65%', '#f5deb3'],
            ['100%', '#dfbe89'],
          ]),
          linGrad('apFloor', '0%', '0%', '0%', '100%', [
            ['0%', '#fff3d4'],
            ['100%', '#ead0a2'],
          ]),
        ].join(''),
        `
        <!-- Trần vòm gỗ + bức tường bao đục 3 vòm kính lớn trong suốt bằng evenodd -->
        <path fill-rule="evenodd" fill="url(#archWood)" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"
          d="M 0 0 L 1920 0 L 1920 650 L 0 650 Z
             M 56 260 Q 320 96 588 260 L 588 615 L 56 615 Z
             M 664 260 Q 960 92 1256 260 L 1256 615 L 664 615 Z
             M 1332 260 Q 1600 96 1864 260 L 1864 615 L 1332 615 Z"/>

        <!-- Nan gỗ trang trí trên vòm trần -->
        <g stroke="#783e19" stroke-width="3" opacity="0.48">
          <line x1="160" y1="0" x2="195" y2="175"/>
          <line x1="340" y1="0" x2="340" y2="145"/>
          <line x1="520" y1="0" x2="495" y2="180"/>
          <line x1="820" y1="0" x2="845" y2="165"/>
          <line x1="960" y1="0" x2="960" y2="140"/>
          <line x1="1100" y1="0" x2="1075" y2="165"/>
          <line x1="1420" y1="0" x2="1445" y2="180"/>
          <line x1="1600" y1="0" x2="1600" y2="145"/>
          <line x1="1780" y1="0" x2="1745" y2="175"/>
        </g>

        <!-- Thanh khung chia cửa kính mảnh màu nâu gỗ -->
        <g stroke="#92532b" stroke-width="5">
          <line x1="56" y1="360" x2="1864" y2="360"/>
          <line x1="56" y1="485" x2="1864" y2="485"/>
          ${[190, 322, 455, 810, 960, 1110, 1465, 1600, 1732]
            .map((mx) => `<line x1="${mx}" y1="165" x2="${mx}" y2="615"/>`)
            .join('')}
        </g>
        <!-- Thanh dầm ngang kem chạy qua sảnh -->
        <rect x="0" y="344" width="1920" height="24" fill="#f5deb3" stroke="${INK}" stroke-width="4"/>

        <!-- 4 cột sảnh kem sáng -->
        ${[0, 588, 1256, 1864]
          .map(
            (cx, i) => `
          <rect x="${i === 0 ? -4 : cx}" y="140" width="${i === 0 || i === 3 ? 62 : 76}" height="520" rx="8" fill="url(#apCol)" stroke="${INK}" stroke-width="4.5"/>
        `,
          )
          .join('')}

        <!-- Sàn gạch men sảnh Nội Bài + bóng nắng chéo -->
        <rect x="0" y="615" width="1920" height="465" fill="url(#apFloor)" stroke="${INK}" stroke-width="4.5"/>
        <g stroke="#c9a472" stroke-width="3" opacity="0.52">
          <line x1="0" y1="685" x2="1920" y2="685"/>
          <line x1="0" y1="768" x2="1920" y2="768"/>
          <line x1="0" y1="868" x2="1920" y2="868"/>
          <line x1="0" y1="976" x2="1920" y2="976"/>
          ${[180, 390, 600, 810, 1020, 1230, 1440, 1650]
            .map((gx) => `<line x1="${gx}" y1="615" x2="${gx + (gx - 960) * 0.25}" y2="1080"/>`)
            .join('')}
        </g>
        <!-- Vệt nắng sàn phản chiếu từ vòm kính -->
        <polygon points="150,620 480,620 350,1080 -30,1080" fill="#ffffff" opacity="0.22"/>
        <polygon points="780,620 1120,620 1040,1080 650,1080" fill="#ffffff" opacity="0.22"/>
        <polygon points="1410,620 1750,620 1730,1080 1320,1080" fill="#ffffff" opacity="0.22"/>
        `,
      ),
    },

    // 4. Tầng 240: Bảng lịch bay xanh dương treo trần (góc trái trên quầy check-in)
    {
      name: 'airport_flight_board',
      w: 380,
      h: 240,
      svg: wrapSvg(
        380,
        240,
        linGrad('boardBlue', '0%', '0%', '0%', '100%', [
          ['0%', '#d7effd'],
          ['100%', '#a5d7f5'],
        ]),
        `
        <!-- 2 thanh treo thép trần -->
        <rect x="92" y="0" width="10" height="44" fill="#d9e4ea" stroke="${INK}" stroke-width="3.5"/>
        <rect x="278" y="0" width="10" height="44" fill="#d9e4ea" stroke="${INK}" stroke-width="3.5"/>
        <!-- Thân bảng -->
        <rect x="20" y="38" width="340" height="176" rx="22" fill="#4a251b" opacity="0.22" transform="translate(6 8)"/>
        <rect x="20" y="38" width="340" height="176" rx="22" fill="url(#boardBlue)" stroke="${INK}" stroke-width="5"/>
        <rect x="34" y="52" width="312" height="40" rx="10" fill="#2c92d8" stroke="${INK}" stroke-width="3.5"/>
        <circle cx="62" cy="72" r="10" fill="#fffaf0"/>
        <rect x="82" y="66" width="120" height="12" rx="6" fill="#fffaf0"/>
        <rect x="34" y="106" width="312" height="92" rx="12" fill="#224e73" stroke="${INK}" stroke-width="3.5"/>
        <!-- Dòng thông tin chuyến bay -->
        <g fill="#7ce8ff">
          <rect x="48" y="122" width="90" height="12" rx="5"/>
          <rect x="155" y="122" width="100" height="12" rx="5" fill="#ffd859"/>
          <rect x="275" y="122" width="54" height="12" rx="5" fill="#8be034"/>
          <rect x="48" y="146" width="90" height="12" rx="5"/>
          <rect x="155" y="146" width="100" height="12" rx="5" fill="#ffd859"/>
          <rect x="275" y="146" width="54" height="12" rx="5"/>
          <rect x="48" y="170" width="90" height="12" rx="5"/>
          <rect x="155" y="170" width="100" height="12" rx="5" fill="#ffd859"/>
          <rect x="275" y="170" width="54" height="12" rx="5"/>
        </g>
        `,
      ),
    },

    // 5. Tầng 460: Chậu cây phía sau quầy check-in
    {
      name: 'airport_plant_back',
      w: 220,
      h: 270,
      svg: wrapSvg(
        220,
        270,
        '',
        `
        <ellipse cx="110" cy="240" rx="52" ry="14" fill="#4a251b" opacity="0.2"/>
        ${monsteraLeaf(85, 130, -24, 0.72, '#4ba822', '#82e03c')}
        ${monsteraLeaf(132, 125, 24, 0.72, '#5cc42b', '#a0f24d')}
        ${monsteraLeaf(108, 108, 0, 0.78, '#6bd432', '#b3fa5c')}
        <polygon points="68,166 152,166 140,238 80,238" fill="#d97b45" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="62" y="150" width="96" height="22" rx="8" fill="#f09960" stroke="${INK}" stroke-width="4.5"/>
        `,
      ),
    },

    // 6. Tầng 500: Quầy thủ tục check-in gỗ uốn cong bên trái
    {
      name: 'airport_checkin_counter',
      w: 780,
      h: 420,
      svg: wrapSvg(
        780,
        420,
        linGrad('counterWood', '0%', '0%', '0%', '100%', [
          ['0%', '#e09a56'],
          ['100%', '#b56c32'],
        ]),
        `
        <!-- Bóng đổ chân quầy -->
        <ellipse cx="380" cy="368" rx="340" ry="34" fill="#4a251b" opacity="0.22"/>
        <!-- Phần thân quầy sau (phía trên phải) -->
        <rect x="400" y="138" width="290" height="175" rx="16" fill="#c77e40" stroke="${INK}" stroke-width="5"/>
        <rect x="386" y="124" width="318" height="28" rx="10" fill="#f5bd76" stroke="${INK}" stroke-width="4.5"/>

        <!-- Quầy check-in cong chính bên trái -->
        <path d="M56 172 L526 172 L526 352 Q290 385 56 352 Z" fill="url(#counterWood)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <!-- Mặt quầy sáng bóng -->
        <path d="M40 156 L542 156 L556 188 Q295 212 30 188 Z" fill="#ffd28a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <!-- Dải trang trí xanh & kem mặt trước -->
        <rect x="128" y="218" width="320" height="58" rx="14" fill="#52b8f2" stroke="${INK}" stroke-width="4"/>
        <circle cx="172" cy="247" r="14" fill="#fffaf0"/>
        <rect x="200" y="238" width="180" height="18" rx="9" fill="#fffaf0"/>
        <!-- Màn hình nhân viên check-in trên mặt bàn -->
        <g transform="translate(200 100)">
          <rect x="0" y="0" width="94" height="62" rx="10" fill="#6b4534" stroke="${INK}" stroke-width="4"/>
          <rect x="8" y="8" width="78" height="46" rx="6" fill="#67d0f5"/>
          <rect x="34" y="62" width="26" height="14" fill="#6b4534" stroke="${INK}" stroke-width="3.5"/>
        </g>
        `,
      ),
    },

    // 7. Tầng 510: Cân hành lý điện tử (Màn hình khớp chính xác scaleText ở world (1212, 527) => local (160, 92))
    {
      name: 'airport_luggage_scale',
      w: 320,
      h: 420,
      svg: wrapSvg(
        320,
        420,
        linGrad('scalePad', '0%', '0%', '0%', '100%', [
          ['0%', '#d7e6ea'],
          ['100%', '#a5bcc5'],
        ]),
        `
        <ellipse cx="160" cy="368" rx="138" ry="28" fill="#4a251b" opacity="0.24"/>
        <!-- Cột đứng đỡ màn hình -->
        <rect x="145" y="138" width="30" height="158" rx="8" fill="#e8ddc8" stroke="${INK}" stroke-width="4.5"/>
        <!-- Khung màn hình LED ở ĐÚNG tâm local (160, 92) -->
        <rect x="64" y="34" width="192" height="116" rx="22" fill="#4f6c78" stroke="${INK}" stroke-width="5"/>
        <rect x="76" y="46" width="168" height="92" rx="14" fill="#1d4f58" stroke="#fff7e2" stroke-width="3"/>
        <path d="M84 54 H232" stroke="#5ed4d8" stroke-width="3" opacity="0.45"/>

        <!-- Đế cân rộng phía dưới -->
        <rect x="24" y="286" width="272" height="76" rx="22" fill="#b87640" stroke="${INK}" stroke-width="5"/>
        <rect x="28" y="268" width="264" height="58" rx="20" fill="url(#scalePad)" stroke="${INK}" stroke-width="5"/>
        <rect x="52" y="280" width="216" height="10" rx="5" fill="#ffffff" opacity="0.55"/>
        `,
      ),
    },

    // 8. Tầng 515: Máy soi chiếu an ninh X-ray (Đèn báo khớp EXACT beaconGlow ở world (1663, 428) => local (310, 23))
    {
      name: 'airport_xray_machine',
      w: 620,
      h: 480,
      svg: wrapSvg(
        620,
        480,
        linGrad('xrayMint', '0%', '0%', '100%', '100%', [
          ['0%', '#d8f5ea'],
          ['55%', '#a3dece'],
          ['100%', '#78bfb0'],
        ]),
        `
        <ellipse cx="320" cy="422" rx="260" ry="34" fill="#4a251b" opacity="0.24"/>

        <!-- Đế băng chuyền con lăn bên trái -->
        <rect x="52" y="328" width="34" height="84" rx="8" fill="#a8b6be" stroke="${INK}" stroke-width="4.5"/>
        <polygon points="32,305 220,305 220,348 32,348" fill="#7c8f99" stroke="${INK}" stroke-width="4.5"/>
        <g fill="#d9e6ed" stroke="${INK}" stroke-width="3">
          ${[56, 86, 116, 146, 176].map((rx) => `<circle cx="${rx}" cy="326" r="9"/>`).join('')}
        </g>

        <!-- Bệ đỡ nhỏ cho đèn báo beaconGlow tại (310, 23) -->
        <rect x="284" y="38" width="52" height="22" rx="8" fill="#ffca4b" stroke="${INK}" stroke-width="4"/>

        <!-- Thân vòm máy soi an ninh lớn -->
        <rect x="195" y="54" width="352" height="352" rx="48" fill="url(#xrayMint)" stroke="${INK}" stroke-width="5"/>
        <path d="M225 74 H515" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity="0.72"/>

        <!-- Khoang hầm soi & rèm chì -->
        <rect x="228" y="122" width="236" height="224" rx="26" fill="#4d3d38" stroke="${INK}" stroke-width="5"/>
        <!-- Dải rèm chì rủ -->
        <g fill="#5b6670" stroke="${INK}" stroke-width="3">
          ${[240, 276, 312, 348, 384, 420]
            .map((cx) => `<rect x="${cx}" y="130" width="32" height="162" rx="5"/>`)
            .join('')}
        </g>
        <!-- Băng chuyền dẫn ra -->
        <polygon points="195,296 472,296 472,380 185,380" fill="#8998a1" stroke="${INK}" stroke-width="4.5"/>
        <rect x="215" y="314" width="235" height="24" rx="6" fill="#5e6b73" stroke="${INK}" stroke-width="3"/>

        <!-- Mặt hông bên phải máy soi có màn hình & nút điều khiển -->
        <rect x="492" y="135" width="42" height="142" rx="10" fill="#fff8e8" stroke="${INK}" stroke-width="4"/>
        <rect x="500" y="148" width="26" height="44" rx="5" fill="#46bae6" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="513" cy="218" r="8" fill="#8be034" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="513" cy="246" r="8" fill="#ff574d" stroke="${INK}" stroke-width="2.5"/>
        `,
      ),
    },

    // 9. Tầng 890: Chậu cây Monstera góc trái tiền cảnh sân bay
    {
      name: 'airport_plant_front_left',
      w: 360,
      h: 480,
      svg: wrapSvg(
        360,
        480,
        linGrad('apPot', '0%', '0%', '100%', '0%', [
          ['0%', '#e88b54'],
          ['55%', '#cf6b36'],
          ['100%', '#a54a1f'],
        ]),
        `
        <ellipse cx="165" cy="436" rx="90" ry="22" fill="#4a251b" opacity="0.24"/>
        ${monsteraLeaf(132, 232, -30, 1.12, '#469e1f', '#7ad938')}
        ${monsteraLeaf(198, 224, 30, 1.08, '#4ba822', '#82e03c')}
        ${monsteraLeaf(165, 198, 0, 1.2, '#5cc42b', '#a0f24d')}
        <polygon points="94,312 236,312 216,434 114,434" fill="url(#apPot)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="84" y="286" width="162" height="34" rx="12" fill="#f09960" stroke="${INK}" stroke-width="5"/>
        `,
      ),
    },

    // 10. Tầng 930: Hàng cột inox & dây nhung đỏ chắn hàng (3 trụ ở world x = 604, 812, 1020)
    {
      name: 'airport_stanchion_rope',
      w: 470,
      h: 120,
      svg: wrapSvg(
        470,
        120,
        linGrad('metalPost', '0%', '0%', '100%', '0%', [
          ['0%', '#d7e4ec'],
          ['45%', '#ffffff'],
          ['100%', '#8ea2ae'],
        ]),
        `
        <!-- Bóng đổ nền -->
        <ellipse cx="27" cy="108" rx="20" ry="6" fill="#4a251b" opacity="0.22"/>
        <ellipse cx="235" cy="108" rx="20" ry="6" fill="#4a251b" opacity="0.22"/>
        <ellipse cx="443" cy="108" rx="20" ry="6" fill="#4a251b" opacity="0.22"/>

        <!-- Dây nhung đỏ võng tự nhiên -->
        <path d="M27 36 Q131 64 235 36 Q339 64 443 36" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
        <path d="M27 36 Q131 64 235 36 Q339 64 443 36" fill="none" stroke="#ff574d" stroke-width="9" stroke-linecap="round"/>
        <path d="M40 38 Q131 62 222 38 M248 38 Q339 62 430 38" fill="none" stroke="#ff9d96" stroke-width="3" stroke-linecap="round"/>

        <!-- 3 trụ inox -->
        ${[27, 235, 443]
          .map(
            (sx) => `
          <ellipse cx="${sx}" cy="104" rx="18" ry="7" fill="#c7d6de" stroke="${INK}" stroke-width="3.5"/>
          <rect x="${sx - 8}" y="26" width="16" height="78" rx="5" fill="url(#metalPost)" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="${sx}" cy="24" r="10" fill="#ffd24c" stroke="${INK}" stroke-width="3.5"/>
        `,
          )
          .join('')}
        `,
      ),
    },
  ];
}
