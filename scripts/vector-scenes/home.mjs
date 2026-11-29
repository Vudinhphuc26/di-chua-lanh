import { INK, linGrad, monsteraLeaf, radGrad, vectorCloud, wrapSvg } from './shared.mjs';

export function buildHomePieces() {
  return [
    // 1. Tầng 0: Bầu trời & mái ngói Hà Nội bên ngoài cửa sổ
    {
      name: 'home_sky_rooftops',
      w: 1920,
      h: 1080,
      svg: wrapSvg(
        1920,
        1080,
        [
          linGrad('skyGrad', '0%', '0%', '0%', '100%', [
            ['0%', '#6ecbff'],
            ['48%', '#aee5ff'],
            ['100%', '#fff2cc'],
          ]),
          linGrad('roofOrange', '0%', '0%', '0%', '100%', [
            ['0%', '#f47b4e'],
            ['100%', '#cf502b'],
          ]),
        ].join(''),
        `
        <rect width="1920" height="1080" fill="url(#skyGrad)"/>
        <circle cx="1135" cy="235" r="76" fill="#fff6b8" opacity="0.65"/>
        <circle cx="1135" cy="235" r="46" fill="#fffce0" opacity="0.9"/>
        ${vectorCloud(905, 232, 0.86)}
        ${vectorCloud(1110, 272, 0.62, '#fffaf0')}

        <!-- Dãy nhà phố cổ Hà Nội nhìn qua ô cửa sổ (x: 760..1260, y: 310..560) -->
        <g>
          <rect x="770" y="395" width="125" height="175" fill="#fde3ad" stroke="${INK}" stroke-width="3.5"/>
          <polygon points="755,400 832,340 910,400" fill="url(#roofOrange)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <rect x="815" y="428" width="32" height="44" rx="4" fill="#6d4b3a" stroke="${INK}" stroke-width="2.5"/>

          <rect x="895" y="365" width="150" height="205" fill="#fff1cc" stroke="${INK}" stroke-width="3.5"/>
          <polygon points="880,372 970,308 1060,372" fill="#e66840" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <rect x="932" y="405" width="30" height="42" rx="4" fill="#89cde8" stroke="${INK}" stroke-width="2.5"/>
          <rect x="978" y="405" width="30" height="42" rx="4" fill="#89cde8" stroke="${INK}" stroke-width="2.5"/>

          <rect x="1038" y="402" width="175" height="168" fill="#f7d596" stroke="${INK}" stroke-width="3.5"/>
          <polygon points="1025,408 1125,342 1228,408" fill="url(#roofOrange)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- Ngọn cây xanh lấp ló -->
          <circle cx="1182" cy="495" r="46" fill="#77d42b" stroke="${INK}" stroke-width="3.5"/>
          <circle cx="1168" cy="480" r="22" fill="#a8f052"/>
          <circle cx="840" cy="512" r="40" fill="#66c224" stroke="${INK}" stroke-width="3.5"/>
        </g>
        `,
      ),
    },

    // 2. Tầng 10: Vỏ phòng Hà Nội 3 mặt tường + sàn gỗ + Ô CỬA SỔ ĐỤC THỦNG (evenodd)
    {
      name: 'home_room_shell',
      w: 1920,
      h: 1080,
      svg: wrapSvg(
        1920,
        1080,
        [
          linGrad('backWallG', '0%', '0%', '0%', '100%', [
            ['0%', '#fff8e6'],
            ['70%', '#ffefc8'],
            ['100%', '#f6daaa'],
          ]),
          linGrad('leftWallG', '0%', '0%', '100%', '100%', [
            ['0%', '#fce7be'],
            ['100%', '#ebc68d'],
          ]),
          linGrad('returnWallG', '0%', '0%', '100%', '0%', [
            ['0%', '#f2d3a2'],
            ['100%', '#dfba84'],
          ]),
          linGrad('floorG', '0%', '0%', '0%', '100%', [
            ['0%', '#eab36a'],
            ['55%', '#dc984a'],
            ['100%', '#c67d33'],
          ]),
          linGrad('trimWoodG', '0%', '0%', '0%', '100%', [
            ['0%', '#c27947'],
            ['100%', '#98562b'],
          ]),
        ].join(''),
        `
        <!-- Trần nhà ấm sáng tránh hở trắng góc trên -->
        <rect x="0" y="0" width="1920" height="120" fill="#fff7e2"/>
        <!-- Tường chính giữa đục rỗng ô cửa sổ vòm (x:825..1195, y:155..535) -->
        <path fill-rule="evenodd" fill="url(#backWallG)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"
          d="M 348 62 L 1355 62 L 1355 645 L 348 645 Z
             M 825 292 C 825 150, 1195 150, 1195 292 L 1195 535 L 825 535 Z"/>

        <!-- Đường chân sáng nhẹ ở trần sau -->
        <rect x="352" y="84" width="999" height="10" fill="#ffffff" opacity="0.45"/>

        <!-- Tường trái nghiêng phối cảnh -->
        <polygon points="0,0 348,62 348,645 0,855" fill="url(#leftWallG)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <!-- Tường vát phải -->
        <polygon points="1355,62 1465,0 1465,785 1355,645" fill="url(#returnWallG)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <!-- Tường mặt tiền phải -->
        <polygon points="1465,0 1920,0 1920,785 1465,785" fill="#fae6c4" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>

        <!-- Chỉ gỗ trần -->
        <polygon points="0,0 348,62 348,86 0,26" fill="url(#trimWoodG)" stroke="${INK}" stroke-width="4"/>
        <rect x="348" y="62" width="1007" height="24" fill="url(#trimWoodG)" stroke="${INK}" stroke-width="4"/>
        <polygon points="1355,62 1465,0 1465,24 1355,86" fill="#8e4e26" stroke="${INK}" stroke-width="4"/>
        <rect x="1465" y="0" width="455" height="24" fill="url(#trimWoodG)" stroke="${INK}" stroke-width="4"/>

        <!-- Len chân tường gỗ -->
        <polygon points="0,822 348,618 348,648 0,858" fill="url(#trimWoodG)" stroke="${INK}" stroke-width="4"/>
        <rect x="348" y="618" width="1007" height="30" fill="url(#trimWoodG)" stroke="${INK}" stroke-width="4"/>
        <polygon points="1355,618 1465,752 1465,785 1355,648" fill="#8e4e26" stroke="${INK}" stroke-width="4"/>
        <rect x="1465" y="752" width="455" height="34" fill="url(#trimWoodG)" stroke="${INK}" stroke-width="4"/>

        <!-- Sàn gỗ sồi ấm phối cảnh tụ -->
        <polygon points="348,645 1355,645 1465,784 1920,784 1920,1080 0,1080 0,855" fill="url(#floorG)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <!-- Nan ván sàn phối cảnh -->
        <g stroke="#7a401c" stroke-width="3" opacity="0.38">
          <line x1="480" y1="645" x2="210" y2="1080"/>
          <line x1="650" y1="645" x2="480" y2="1080"/>
          <line x1="820" y1="645" x2="770" y2="1080"/>
          <line x1="990" y1="645" x2="1070" y2="1080"/>
          <line x1="1160" y1="645" x2="1370" y2="1080"/>
          <line x1="1330" y1="645" x2="1670" y2="1080"/>
          <line x1="1580" y1="784" x2="1910" y2="1080"/>
          <line x1="170" y1="765" x2="1520" y2="765"/>
          <line x1="40" y1="880" x2="1920" y2="880"/>
          <line x1="0" y1="985" x2="1920" y2="985"/>
        </g>
        <!-- Đường highlight bóng mặt sàn -->
        <polygon points="355,648 1350,648 1455,782 1915,782 1915,795 1445,795 1340,660 365,660 15,870 15,856" fill="#ffefc9" opacity="0.35"/>
        `,
      ),
    },

    // 3. Tầng 14: Khu phòng tắm bên phải (gạch xanh ngọc bóng, gương soi & khung cửa gỗ)
    {
      name: 'home_bathroom_shell',
      w: 520,
      h: 920,
      svg: wrapSvg(
        520,
        920,
        [
          linGrad('tileGrad', '0%', '0%', '0%', '100%', [
            ['0%', '#7ad9d1'],
            ['100%', '#4cb5ae'],
          ]),
          linGrad('doorWood', '0%', '0%', '100%', '0%', [
            ['0%', '#c97e4a'],
            ['100%', '#98562b'],
          ]),
          linGrad('mirrorGrad', '0%', '0%', '100%', '100%', [
            ['0%', '#e8fbff'],
            ['50%', '#b5ebfa'],
            ['100%', '#d9f6ff'],
          ]),
        ].join(''),
        `
        <!-- Bóng hắt cửa phòng tắm ra sàn -->
        <ellipse cx="265" cy="832" rx="205" ry="28" fill="#4a251b" opacity="0.16"/>

        <!-- Khung cửa gỗ ngoài -->
        <rect x="65" y="72" width="410" height="752" rx="14" fill="url(#doorWood)" stroke="${INK}" stroke-width="5"/>
        <!-- Tường gạch men xanh ngọc bên trong -->
        <rect x="96" y="102" width="348" height="696" rx="6" fill="url(#tileGrad)" stroke="${INK}" stroke-width="4.5"/>

        <!-- Lưới gạch men sạch nét -->
        <g stroke="#368d87" stroke-width="2.5" opacity="0.48">
          <line x1="96" y1="185" x2="444" y2="185"/>
          <line x1="96" y1="270" x2="444" y2="270"/>
          <line x1="96" y1="355" x2="444" y2="355"/>
          <line x1="96" y1="440" x2="444" y2="440"/>
          <line x1="96" y1="525" x2="444" y2="525"/>
          <line x1="96" y1="610" x2="444" y2="610"/>
          <line x1="96" y1="695" x2="444" y2="695"/>
          <line x1="183" y1="102" x2="183" y2="725"/>
          <line x1="270" y1="102" x2="270" y2="725"/>
          <line x1="357" y1="102" x2="357" y2="725"/>
        </g>

        <!-- Sàn gạch phòng tắm sáng bóng -->
        <rect x="96" y="720" width="348" height="78" fill="#cfe8e3" stroke="${INK}" stroke-width="4"/>
        <line x1="96" y1="758" x2="444" y2="758" stroke="#9ac2ba" stroke-width="2.5"/>
        <line x1="210" y1="720" x2="185" y2="798" stroke="#9ac2ba" stroke-width="2.5"/>
        <line x1="330" y1="720" x2="350" y2="798" stroke="#9ac2ba" stroke-width="2.5"/>

        <!-- Gương soi vát sáng gắn tường phải (chừa khoảng thoáng với bình nóng lạnh) -->
        <rect x="352" y="232" width="88" height="196" rx="16" fill="#d9cbb8" stroke="${INK}" stroke-width="4.5"/>
        <rect x="360" y="240" width="72" height="180" rx="11" fill="url(#mirrorGrad)" stroke="${INK}" stroke-width="3"/>
        <polygon points="368,250 398,250 368,325" fill="#ffffff" opacity="0.65"/>
        <polygon points="406,250 424,250 374,380 364,380" fill="#ffffff" opacity="0.45"/>

        <!-- Cánh cửa gỗ mở gập sang mép phải -->
        <polygon points="444,98 514,48 514,872 444,798" fill="#b86c3a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <polygon points="454,116 502,82 502,422 454,432" fill="#9e572c" stroke="${INK}" stroke-width="3"/>
        <polygon points="454,468 502,464 502,820 454,772" fill="#9e572c" stroke="${INK}" stroke-width="3"/>
        `,
      ),
    },

    // 4. Tầng 18: Dây đèn tròn ấm áp trên trần
    {
      name: 'home_string_lights',
      w: 840,
      h: 220,
      svg: wrapSvg(
        840,
        220,
        radGrad('bulbGlow', '50%', '50%', '50%', [
          ['0%', '#fff8b8', 0.95],
          ['60%', '#ffd75e', 0.45],
          ['100%', '#ffd75e', 0],
        ]),
        `
        <path d="M22 28 Q210 135 420 62 Q630 142 818 32" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
        ${[
          [88, 70],
          [175, 96],
          [268, 96],
          [358, 76],
          [462, 74],
          [555, 98],
          [652, 98],
          [742, 70],
        ]
          .map(
            ([bx, by]) => `
          <circle cx="${bx}" cy="${by + 16}" r="28" fill="url(#bulbGlow)"/>
          <rect x="${bx - 5}" y="${by - 2}" width="10" height="8" rx="3" fill="#70432c" stroke="${INK}" stroke-width="2.5"/>
          <circle cx="${bx}" cy="${by + 15}" r="11" fill="#fff6a8" stroke="${INK}" stroke-width="3"/>
          <circle cx="${bx - 3}" cy="${by + 11}" r="3.5" fill="#ffffff"/>
        `,
          )
          .join('')}
        `,
      ),
    },

    // 5. Tầng 20: Bảng ghim gỗ tường trái gắn ảnh Polaroid
    {
      name: 'home_corkboard',
      w: 360,
      h: 380,
      svg: wrapSvg(
        360,
        380,
        linGrad('corkG', '0%', '0%', '100%', '100%', [
          ['0%', '#eab676'],
          ['100%', '#cf924f'],
        ]),
        `
        <g transform="skewY(-13) translate(10 60)">
          <rect x="20" y="18" width="290" height="230" rx="16" fill="#4a251b" opacity="0.22"/>
          <rect x="14" y="10" width="290" height="230" rx="16" fill="#a86234" stroke="${INK}" stroke-width="5"/>
          <rect x="30" y="26" width="258" height="198" rx="10" fill="url(#corkG)" stroke="${INK}" stroke-width="3.5"/>
          <!-- 4 ảnh Polaroid -->
          <g transform="translate(52 44) rotate(-6)">
            <rect width="68" height="78" rx="6" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
            <rect x="7" y="8" width="54" height="46" rx="4" fill="#92d8f8" stroke="${INK}" stroke-width="2"/>
            <circle cx="34" cy="6" r="5" fill="#ff574d" stroke="${INK}" stroke-width="2"/>
          </g>
          <g transform="translate(132 52) rotate(5)">
            <rect width="68" height="78" rx="6" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
            <rect x="7" y="8" width="54" height="46" rx="4" fill="#ffd26b" stroke="${INK}" stroke-width="2"/>
            <circle cx="34" cy="6" r="5" fill="#47b8ff" stroke="${INK}" stroke-width="2"/>
          </g>
          <g transform="translate(206 42) rotate(-3)">
            <rect width="64" height="74" rx="6" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
            <rect x="7" y="8" width="50" height="42" rx="4" fill="#9be858" stroke="${INK}" stroke-width="2"/>
            <circle cx="32" cy="6" r="5" fill="#ffae2b" stroke="${INK}" stroke-width="2"/>
          </g>
          <g transform="translate(88 128) rotate(3)">
            <rect width="74" height="80" rx="6" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
            <rect x="7" y="8" width="60" height="48" rx="4" fill="#ffb899" stroke="${INK}" stroke-width="2"/>
            <circle cx="37" cy="6" r="5" fill="#ff574d" stroke="${INK}" stroke-width="2"/>
          </g>
          <g transform="translate(182 132) rotate(-5)">
            <rect width="66" height="76" rx="6" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
            <rect x="7" y="8" width="52" height="44" rx="4" fill="#c7b5ff" stroke="${INK}" stroke-width="2"/>
            <circle cx="33" cy="6" r="5" fill="#77d42b" stroke="${INK}" stroke-width="2"/>
          </g>
        </g>
        `,
      ),
    },

    // 6. Tầng 22: Khung cửa sổ vòm & 2 cánh cửa chớp gỗ mở (trung tâm kính trong suốt)
    {
      name: 'home_window_shutters',
      w: 660,
      h: 540,
      svg: wrapSvg(
        660,
        540,
        linGrad('shutterWood', '0%', '0%', '0%', '100%', [
          ['0%', '#d98f54'],
          ['100%', '#b06430'],
        ]),
        `
        <!-- Khung vòm chính đục trong suốt ở giữa (local window: x 145..515, y 80..460) -->
        <path fill-rule="evenodd" fill="url(#shutterWood)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"
          d="M 122 224 C 122 38, 538 38, 538 224 L 538 476 L 122 476 Z
             M 148 222 C 148 74, 512 74, 512 222 L 512 452 L 148 452 Z"/>
        <!-- Bậu cửa sổ dưới -->
        <rect x="110" y="462" width="440" height="26" rx="10" fill="#e6a267" stroke="${INK}" stroke-width="4.5"/>
        <rect x="122" y="466" width="416" height="8" rx="4" fill="#ffe2b5" opacity="0.65"/>

        <!-- Thanh chia vòm mảnh & kính phản chiếu nhẹ -->
        <path d="M148 222 H512 M330 98 V452 M148 338 H512" stroke="#8e4f27" stroke-width="5" opacity="0.75"/>
        <polygon points="164,235 235,235 164,345" fill="#ffffff" opacity="0.22"/>
        <polygon points="344,235 415,235 344,345" fill="#ffffff" opacity="0.22"/>

        <!-- Cánh cửa chớp trái mở ra -->
        <polygon points="130,218 22,196 22,456 130,452" fill="url(#shutterWood)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <g stroke="#783d19" stroke-width="4" stroke-linecap="round">
          ${[238, 268, 298, 328, 358, 388, 418]
            .map((ly) => `<line x1="36" y1="${ly - 10}" x2="116" y2="${ly}"/>`)
            .join('')}
        </g>

        <!-- Cánh cửa chớp phải mở ra -->
        <polygon points="530,218 638,196 638,456 530,452" fill="url(#shutterWood)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <g stroke="#783d19" stroke-width="4" stroke-linecap="round">
          ${[238, 268, 298, 328, 358, 388, 418]
            .map((ly) => `<line x1="544" y1="${ly}" x2="624" y2="${ly - 10}"/>`)
            .join('')}
        </g>
        `,
      ),
    },

    // 7. Tầng 45: Thảm bện tròn ấm áp giữa phòng
    {
      name: 'home_round_rug',
      w: 820,
      h: 340,
      svg: wrapSvg(
        820,
        340,
        radGrad('rugGrad', '50%', '45%', '52%', [
          ['0%', '#fff8e2'],
          ['75%', '#f5d9a1'],
          ['100%', '#e0b772'],
        ]),
        `
        <ellipse cx="410" cy="178" rx="392" ry="144" fill="#4a251b" opacity="0.18"/>
        <ellipse cx="410" cy="168" rx="386" ry="138" fill="url(#rugGrad)" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="410" cy="168" rx="338" ry="116" fill="none" stroke="#cf9a54" stroke-width="10" stroke-dasharray="18 10"/>
        <ellipse cx="410" cy="168" rx="270" ry="90" fill="none" stroke="#fff9eb" stroke-width="7"/>
        <ellipse cx="410" cy="168" rx="195" ry="64" fill="none" stroke="#cf9a54" stroke-width="8" stroke-dasharray="14 8"/>
        <ellipse cx="410" cy="168" rx="115" ry="38" fill="#ffeec8" stroke="#d8a55d" stroke-width="4"/>
        `,
      ),
    },

    // 8. Tầng 345: Bình nóng lạnh 3D tách riêng (gắn vào heaterVisual)
    {
      name: 'home_water_heater',
      w: 240,
      h: 270,
      svg: wrapSvg(
        240,
        270,
        linGrad('heaterBody', '0%', '0%', '100%', '100%', [
          ['0%', '#ffffff'],
          ['65%', '#eaf2f6'],
          ['100%', '#c9dbe4'],
        ]),
        `
        <ellipse cx="122" cy="196" rx="76" ry="18" fill="#317b76" opacity="0.28"/>
        <!-- Ống dẫn nước dưới -->
        <rect x="86" y="182" width="14" height="32" rx="5" fill="#9fb6c2" stroke="${INK}" stroke-width="3.5"/>
        <rect x="140" y="182" width="14" height="32" rx="5" fill="#9fb6c2" stroke="${INK}" stroke-width="3.5"/>
        <!-- Thân bình bo tròn cel-shaded -->
        <rect x="38" y="22" width="164" height="172" rx="40" fill="url(#heaterBody)" stroke="${INK}" stroke-width="5"/>
        <path d="M58 40 C86 30 144 30 176 42" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>
        <!-- Đồng hồ nhiệt độ giữa bình -->
        <circle cx="120" cy="96" r="24" fill="#fffaf0" stroke="${INK}" stroke-width="4"/>
        <circle cx="120" cy="96" r="16" fill="#e5f4fa"/>
        <path d="M120 96 L130 85" stroke="#ff574d" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="120" cy="96" r="4" fill="${INK}"/>
        <!-- Hộp công tắc phía dưới bình -->
        <rect x="82" y="142" width="76" height="30" rx="10" fill="#b4c8d3" stroke="${INK}" stroke-width="3.5"/>
        <rect x="92" y="150" width="32" height="12" rx="4" fill="#fff8e8" stroke="${INK}" stroke-width="2"/>
        `,
      ),
    },

    // 9. Tầng 470: Tủ lạnh mini xanh bạc hà 2 cánh (nóc ở local y=56..70 -> world 521..535 cho chai nước mắm)
    {
      name: 'home_mini_fridge',
      w: 290,
      h: 420,
      svg: wrapSvg(
        290,
        420,
        linGrad('fridgeMint', '0%', '0%', '100%', '100%', [
          ['0%', '#b9f0cb'],
          ['55%', '#88d6a6'],
          ['100%', '#5eb382'],
        ]),
        `
        <!-- Bóng sàn dưới tủ lạnh -->
        <ellipse cx="150" cy="378" rx="115" ry="26" fill="#4a251b" opacity="0.24"/>
        <!-- Chân tủ -->
        <rect x="58" y="346" width="26" height="24" rx="8" fill="#5e4034" stroke="${INK}" stroke-width="4"/>
        <rect x="206" y="346" width="26" height="24" rx="8" fill="#5e4034" stroke="${INK}" stroke-width="4"/>

        <!-- Thân tủ lạnh bo tròn -->
        <rect x="42" y="54" width="206" height="304" rx="34" fill="url(#fridgeMint)" stroke="${INK}" stroke-width="5"/>
        <!-- Mặt nóc sáng bóng đỡ chai nước mắm -->
        <path d="M56 76 C56 60 234 60 234 76" fill="none" stroke="#e4ffec" stroke-width="9" stroke-linecap="round"/>
        <!-- Đường chia 2 cánh tủ -->
        <line x1="46" y1="168" x2="244" y2="168" stroke="${INK}" stroke-width="4.5"/>
        <!-- Tay nắm chrome -->
        <rect x="64" y="110" width="16" height="42" rx="8" fill="#fffaf0" stroke="${INK}" stroke-width="3.5"/>
        <rect x="64" y="186" width="16" height="58" rx="8" fill="#fffaf0" stroke="${INK}" stroke-width="3.5"/>
        <!-- Miếng sáng dọc thân tủ -->
        <rect x="212" y="88" width="14" height="232" rx="7" fill="#ffffff" opacity="0.34"/>
        `,
      ),
    },

    // 10. Tầng 510: Bàn học gỗ + đèn bàn cam san hô + sổ mở (world x: 735..1295, mặt bàn local y: 122..166)
    {
      name: 'home_study_desk',
      w: 560,
      h: 380,
      svg: wrapSvg(
        560,
        380,
        [
          linGrad('deskTop', '0%', '0%', '0%', '100%', [
            ['0%', '#f4ba72'],
            ['100%', '#d78c3e'],
          ]),
          linGrad('lampCoral', '0%', '0%', '100%', '100%', [
            ['0%', '#ff8c69'],
            ['100%', '#e85838'],
          ]),
        ].join(''),
        `
        <!-- Bóng đổ gầm bàn -->
        <ellipse cx="280" cy="340" rx="236" ry="30" fill="#4a251b" opacity="0.22"/>
        <!-- 4 chân bàn gỗ -->
        <rect x="62" y="160" width="30" height="176" rx="8" fill="#9a5528" stroke="${INK}" stroke-width="4.5"/>
        <rect x="468" y="160" width="30" height="176" rx="8" fill="#9a5528" stroke="${INK}" stroke-width="4.5"/>
        <rect x="115" y="160" width="24" height="148" rx="6" fill="#7c421c" stroke="${INK}" stroke-width="4"/>
        <rect x="421" y="160" width="24" height="148" rx="6" fill="#7c421c" stroke="${INK}" stroke-width="4"/>

        <!-- Ngăn kéo giữa bàn -->
        <rect x="52" y="146" width="456" height="58" rx="10" fill="#b76d38" stroke="${INK}" stroke-width="4.5"/>
        <line x1="280" y1="154" x2="280" y2="200" stroke="${INK}" stroke-width="3.5"/>
        <circle cx="170" cy="177" r="7" fill="#ffd24c" stroke="${INK}" stroke-width="3"/>
        <circle cx="390" cy="177" r="7" fill="#ffd24c" stroke="${INK}" stroke-width="3"/>

        <!-- Mặt bàn phẳng rộng -->
        <polygon points="34,148 76,104 484,104 526,148" fill="url(#deskTop)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="34" y="146" width="492" height="18" rx="6" fill="#c77a32" stroke="${INK}" stroke-width="4.5"/>
        <line x1="78" y1="112" x2="480" y2="112" stroke="#ffeac2" stroke-width="4" stroke-linecap="round" opacity="0.6"/>

        <!-- Đèn bàn cam san hô bên trái bàn -->
        <g transform="translate(88 22)">
          <ellipse cx="42" cy="108" rx="28" ry="10" fill="#e85838" stroke="${INK}" stroke-width="3.8"/>
          <path d="M40 104 L18 54 L56 26" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M40 104 L18 54 L56 26" fill="none" stroke="#ffe8c4" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M40 24 L82 8 L96 42 L54 50 Z" fill="url(#lampCoral)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <ellipse cx="86" cy="27" rx="8" ry="16" transform="rotate(-18 86 27)" fill="#fff8b0" stroke="${INK}" stroke-width="3"/>
        </g>

        <!-- Cuốn sổ mở chính giữa bàn -->
        <g transform="translate(248 112)">
          <rect x="0" y="6" width="124" height="32" rx="6" fill="#fffaf0" stroke="${INK}" stroke-width="3.5"/>
          <line x1="62" y1="6" x2="62" y2="38" stroke="${INK}" stroke-width="3"/>
          <path d="M14 16 H50 M14 24 H46 M74 16 H110 M74 24 H104" stroke="#b99c7d" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        `,
      ),
    },

    // 11. Tầng 530: Giường gỗ ấm + đệm chăn cam đào phồng (world x:115..775, y:450..930)
    {
      name: 'home_bed_unit',
      w: 660,
      h: 480,
      svg: wrapSvg(
        660,
        480,
        [
          linGrad('bedWood', '0%', '0%', '0%', '100%', [
            ['0%', '#c77c45'],
            ['100%', '#904e23'],
          ]),
          linGrad('quiltPeach', '0%', '0%', '100%', '100%', [
            ['0%', '#ffa985'],
            ['65%', '#f27f59'],
            ['100%', '#d95c38'],
          ]),
        ].join(''),
        `
        <!-- Bóng sàn dưới gầm giường -->
        <ellipse cx="330" cy="415" rx="285" ry="44" fill="#4a251b" opacity="0.25"/>

        <!-- Đầu giường gỗ phía sau -->
        <rect x="130" y="34" width="398" height="128" rx="20" fill="url(#bedWood)" stroke="${INK}" stroke-width="5"/>
        <rect x="122" y="16" width="32" height="156" rx="14" fill="#d98f54" stroke="${INK}" stroke-width="5"/>
        <rect x="504" y="16" width="32" height="156" rx="14" fill="#d98f54" stroke="${INK}" stroke-width="5"/>
        <circle cx="138" cy="18" r="14" fill="#e9a467" stroke="${INK}" stroke-width="4.5"/>
        <circle cx="520" cy="18" r="14" fill="#e9a467" stroke="${INK}" stroke-width="4.5"/>

        <!-- Đệm kem trắng êm -->
        <polygon points="145,108 514,108 564,258 96,258" fill="#fffaf0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <!-- 2 gối ngủ êm -->
        <rect x="168" y="88" width="144" height="58" rx="24" fill="#fffef7" stroke="${INK}" stroke-width="4.5"/>
        <rect x="336" y="88" width="144" height="58" rx="24" fill="#fffef7" stroke="${INK}" stroke-width="4.5"/>
        <path d="M192 104 Q240 96 288 104 M360 104 Q408 96 456 104" fill="none" stroke="#f0d9b8" stroke-width="4" stroke-linecap="round"/>

        <!-- Chăn bông cam đào phủ rộng đỡ đủ 5 món đồ -->
        <path d="M112 162 Q330 144 546 162 L572 342 Q330 364 88 342 Z" fill="url(#quiltPeach)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <!-- Nếp chần bông & vệt sáng trên mặt chăn -->
        <path d="M135 220 Q330 206 525 220 M115 278 Q330 264 545 278" fill="none" stroke="#bd4728" stroke-width="3.5" opacity="0.4"/>
        <path d="M148 182 Q280 172 415 178" fill="none" stroke="#ffd8c4" stroke-width="8" stroke-linecap="round" opacity="0.65"/>

        <!-- Thành đuôi giường gỗ mặt trước -->
        <rect x="78" y="302" width="504" height="84" rx="18" fill="url(#bedWood)" stroke="${INK}" stroke-width="5"/>
        <rect x="74" y="290" width="32" height="128" rx="12" fill="#d98f54" stroke="${INK}" stroke-width="5"/>
        <rect x="554" y="290" width="32" height="128" rx="12" fill="#d98f54" stroke="${INK}" stroke-width="5"/>
        <rect x="122" y="320" width="416" height="44" rx="10" fill="#a85e30" stroke="${INK}" stroke-width="3.5"/>
        `,
      ),
    },

    // 12. Tầng 550: Tủ đầu giường (world x: 660..870, mặt tủ ở local y=56..78 đỡ kem chống nắng)
    {
      name: 'home_nightstand',
      w: 210,
      h: 250,
      svg: wrapSvg(
        210,
        250,
        linGrad('nsWood', '0%', '0%', '0%', '100%', [
          ['0%', '#d98f54'],
          ['100%', '#a35b2c'],
        ]),
        `
        <ellipse cx="105" cy="220" rx="84" ry="18" fill="#4a251b" opacity="0.22"/>
        <rect x="38" y="182" width="22" height="36" rx="7" fill="#7d411c" stroke="${INK}" stroke-width="4"/>
        <rect x="150" y="182" width="22" height="36" rx="7" fill="#7d411c" stroke="${INK}" stroke-width="4"/>
        <rect x="28" y="64" width="154" height="128" rx="14" fill="url(#nsWood)" stroke="${INK}" stroke-width="4.5"/>
        <polygon points="18,74 42,46 168,46 192,74" fill="#f0b06e" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        <rect x="44" y="88" width="122" height="40" rx="8" fill="#b86b38" stroke="${INK}" stroke-width="3.5"/>
        <circle cx="105" cy="108" r="7" fill="#ffd24c" stroke="${INK}" stroke-width="2.8"/>
        <rect x="44" y="138" width="122" height="40" rx="8" fill="#b86b38" stroke="${INK}" stroke-width="3.5"/>
        <circle cx="105" cy="158" r="7" fill="#ffd24c" stroke="${INK}" stroke-width="2.8"/>
        `,
      ),
    },

    // 13. Tầng 552: Chậu rửa sứ trắng + Vòi inox chrome (EXACT đầu vòi local (128, 104) = world (1805, 524), tâm bồn local (120, 136) = world (1797, 556))
    {
      name: 'home_sink_faucet',
      w: 230,
      h: 300,
      svg: wrapSvg(
        230,
        300,
        [
          linGrad('porcelainG', '0%', '0%', '0%', '100%', [
            ['0%', '#ffffff'],
            ['60%', '#eef6fb'],
            ['100%', '#c5dce8'],
          ]),
          linGrad('chromeG', '0%', '0%', '100%', '0%', [
            ['0%', '#d7e6ee'],
            ['45%', '#ffffff'],
            ['100%', '#98b4c4'],
          ]),
        ].join(''),
        `
        <!-- Ống xả chữ U gắn tường -->
        <path d="M120 182 V248 C120 266 154 266 154 248 V224 H198" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M120 182 V248 C120 266 154 266 154 248 V224 H198" fill="none" stroke="url(#chromeG)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Thân bồn rửa sứ trắng bo tròn -->
        <path d="M40 132 C40 185 80 198 120 198 C164 198 196 182 196 132 Z" fill="url(#porcelainG)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <!-- Vành & Lòng chậu hứng nước ở đúng local (120, 136) -->
        <ellipse cx="118" cy="134" rx="80" ry="26" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <ellipse cx="118" cy="136" rx="64" ry="17" fill="#d9eef8" stroke="#9ac2d6" stroke-width="3"/>
        <ellipse cx="120" cy="139" rx="12" ry="4" fill="#708d9c"/>

        <!-- Cổ vòi nước chrome cong qua, đầu miệng vòi đặt CHÍNH XÁC tại (128, 104) -->
        <rect x="164" y="102" width="18" height="22" rx="6" fill="url(#chromeG)" stroke="${INK}" stroke-width="3.5"/>
        <path d="M173 108 V86 C173 66 128 66 128 96 V104" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
        <path d="M173 108 V86 C173 66 128 66 128 96 V104" fill="none" stroke="url(#chromeG)" stroke-width="9" stroke-linecap="round"/>
        <!-- Miệng đầu vòi inox kết thúc ngay (128, 104) -->
        <rect x="122" y="100" width="12" height="5" rx="2" fill="#89a5b5" stroke="${INK}" stroke-width="2.5"/>
        <!-- Tay gạt vòi -->
        <path d="M168 106 L154 98" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
        <path d="M168 106 L154 98" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
        `,
      ),
    },

    // 14. Tầng 825: Chậu cây Monstera góc trái tiền cảnh
    {
      name: 'home_monstera_plant',
      w: 320,
      h: 440,
      svg: wrapSvg(
        320,
        440,
        linGrad('potTerra', '0%', '0%', '100%', '0%', [
          ['0%', '#e88b54'],
          ['55%', '#cf6b36'],
          ['100%', '#a54a1f'],
        ]),
        `
        <ellipse cx="148" cy="396" rx="84" ry="22" fill="#4a251b" opacity="0.24"/>
        <!-- Lá Monstera xòe tầng sau -->
        ${monsteraLeaf(125, 210, -28, 1.05, '#469e1f', '#7ad938')}
        ${monsteraLeaf(178, 198, 28, 1.02, '#4ba822', '#82e03c')}
        ${monsteraLeaf(148, 178, 2, 1.12, '#5cc42b', '#a0f24d')}
        <!-- Hoa kem trắng điểm xuyết -->
        <circle cx="94" cy="242" r="9" fill="#fffaf0" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="94" cy="242" r="3" fill="#ffae2b"/>
        <circle cx="204" cy="250" r="8" fill="#fffaf0" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="204" cy="250" r="3" fill="#ffae2b"/>
        <!-- Chậu đất nung -->
        <polygon points="84,280 212,280 194,392 102,392" fill="url(#potTerra)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <rect x="74" y="256" width="148" height="32" rx="12" fill="#f09960" stroke="${INK}" stroke-width="5"/>
        <path d="M90 266 H196" stroke="#ffcca6" stroke-width="6" stroke-linecap="round" opacity="0.7"/>
        `,
      ),
    },
  ];
}
