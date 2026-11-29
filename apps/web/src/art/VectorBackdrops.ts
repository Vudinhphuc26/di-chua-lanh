import type Phaser from 'phaser';

export type VectorBackdropKey = 'bg_home_hanoi' | 'bg_airport_noibai' | 'bg_golden_bridge';

const INK = '#3b2820';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  return [c, ctx];
}

function drawPoly(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  fill: string | CanvasGradient,
  lineWidth = 3,
  stroke = INK,
): void {
  if (pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function fillStrokeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  lineWidth = 3,
  stroke = INK,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawSoftShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  alpha = 0.2,
): void {
  ctx.save();
  ctx.fillStyle = `rgba(59, 40, 32, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCloudBank(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Tầng bóng mây xanh tím nhạt phía dưới
  ctx.fillStyle = 'rgba(182, 206, 224, 0.72)';
  ctx.beginPath();
  ctx.arc(-52, 16, 36, 0, Math.PI * 2);
  ctx.arc(0, 12, 48, 0, Math.PI * 2);
  ctx.arc(58, 16, 34, 0, Math.PI * 2);
  ctx.fill();

  // Tầng mây kem nắng ấm phía trên
  const cg = ctx.createLinearGradient(0, -45, 0, 30);
  cg.addColorStop(0, '#fff9ea');
  cg.addColorStop(1, '#ffe6be');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(-56, 8, 34, 0, Math.PI * 2);
  ctx.arc(-18, -14, 42, 0, Math.PI * 2);
  ctx.arc(28, -8, 38, 0, Math.PI * 2);
  ctx.arc(64, 10, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * CẢNH 1: Phòng Hà Nội Phối Cảnh Hộp Búp Bê 2.5D Đa Lớp chuẩn Toca Life World
 */
function drawHomeHanoiBackdrop(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(1920, 1080);

  // 1. Trần nhà & Hệ 3 bức tường nghiêng tạo chiều sâu 2.5D
  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(0, 0, 1920, 120);

  // Tường trái nghiêng vào phòng
  const leftWallGrad = ctx.createLinearGradient(0, 100, 348, 720);
  leftWallGrad.addColorStop(0, '#fcebd1');
  leftWallGrad.addColorStop(1, '#efd3ab');
  drawPoly(
    ctx,
    [
      [0, 0],
      [348, 62],
      [348, 645],
      [0, 855],
    ],
    leftWallGrad,
    3,
  );

  // Tường chính giữa ấm sáng
  const backWallGrad = ctx.createLinearGradient(348, 62, 1355, 645);
  backWallGrad.addColorStop(0, '#fdf2dc');
  backWallGrad.addColorStop(0.65, '#fff6e4');
  backWallGrad.addColorStop(1, '#f3dec0');
  drawPoly(
    ctx,
    [
      [348, 62],
      [1355, 62],
      [1355, 645],
      [348, 645],
    ],
    backWallGrad,
    3,
  );

  // Tường vát phải chiều sâu
  const returnWallGrad = ctx.createLinearGradient(1355, 62, 1465, 785);
  returnWallGrad.addColorStop(0, '#f2dbba');
  returnWallGrad.addColorStop(1, '#e1c196');
  drawPoly(
    ctx,
    [
      [1355, 62],
      [1465, 0],
      [1465, 785],
      [1355, 645],
    ],
    returnWallGrad,
    3,
  );

  // Tường mặt tiền bên phải chứa cửa phòng tắm
  const rightWallGrad = ctx.createLinearGradient(1465, 0, 1920, 785);
  rightWallGrad.addColorStop(0, '#faebd3');
  rightWallGrad.addColorStop(1, '#ead0ab');
  drawPoly(
    ctx,
    [
      [1465, 0],
      [1920, 0],
      [1920, 785],
      [1465, 785],
    ],
    rightWallGrad,
    3,
  );

  // Chỉ gỗ trần & Len chân tường theo phối cảnh 3 mặt
  drawPoly(
    ctx,
    [
      [0, 0],
      [348, 62],
      [348, 84],
      [0, 26],
    ],
    '#a36c42',
    3,
  );
  fillStrokeRoundRect(ctx, 348, 62, 1007, 22, 0, '#b57b4e', 3);
  drawPoly(
    ctx,
    [
      [1355, 62],
      [1465, 0],
      [1465, 24],
      [1355, 84],
    ],
    '#8c5934',
    3,
  );

  // Len chân tường dưới
  drawPoly(
    ctx,
    [
      [0, 822],
      [348, 618],
      [348, 648],
      [0, 858],
    ],
    '#9a633b',
    3,
  );
  fillStrokeRoundRect(ctx, 348, 618, 1007, 30, 0, '#ac7247', 3);
  drawPoly(
    ctx,
    [
      [1355, 618],
      [1465, 750],
      [1465, 785],
      [1355, 648],
    ],
    '#85522e',
    3,
  );
  fillStrokeRoundRect(ctx, 1465, 750, 455, 34, 0, '#a36c42', 3);

  // 2. Sàn gỗ sồi ấm có phối cảnh tụ vào giữa & Thảm bện Toca
  const floorGrad = ctx.createLinearGradient(0, 645, 0, 1080);
  floorGrad.addColorStop(0, '#eab97a');
  floorGrad.addColorStop(0.5, '#dd9f5c');
  floorGrad.addColorStop(1, '#c98542');
  drawPoly(
    ctx,
    [
      [348, 645],
      [1355, 645],
      [1465, 784],
      [1920, 784],
      [1920, 1080],
      [0, 1080],
      [0, 855],
    ],
    floorGrad,
    3,
  );

  // Các đường mạch ván gỗ phối cảnh
  ctx.strokeStyle = 'rgba(112, 62, 24, 0.34)';
  ctx.lineWidth = 3;
  for (const fy of [686, 734, 792, 858, 932, 1014]) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(1920, fy);
    ctx.stroke();
  }
  for (let i = -3; i <= 5; i++) {
    const topX = 880 + i * 195;
    const botX = 920 + i * 290;
    ctx.beginPath();
    ctx.moveTo(topX, 645);
    ctx.lineTo(botX, 1080);
    ctx.stroke();
  }

  // Thảm bầu dục Toca ấm cúng ở giữa sàn (tâm 960, 902)
  drawSoftShadow(ctx, 965, 912, 315, 104, 0.16);
  ctx.save();
  ctx.strokeStyle = '#fff5dc';
  ctx.lineWidth = 6;
  for (let a = 0; a < Math.PI * 2; a += 0.22) {
    const x1 = 960 + Math.cos(a) * 298;
    const y1 = 902 + Math.sin(a) * 94;
    const x2 = 960 + Math.cos(a) * 314;
    const y2 = 902 + Math.sin(a) * 101;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(960, 902, 296, 94, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5be6b';
  ctx.beginPath();
  ctx.ellipse(960, 902, 244, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3aaed8';
  ctx.beginPath();
  ctx.ellipse(960, 902, 184, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Cửa sổ 2 cánh mở ra mái ngói bình minh Hà Nội (855..1315, 112..468)
  // Khung cảnh ngoài trời bên trong ô cửa sổ
  fillStrokeRoundRect(ctx, 956, 126, 268, 318, 6, '#ffd27f', 4);
  const skyWinGrad = ctx.createLinearGradient(0, 126, 0, 444);
  skyWinGrad.addColorStop(0, '#8dd4f0');
  skyWinGrad.addColorStop(0.45, '#ffe09c');
  skyWinGrad.addColorStop(1, '#ffb884');
  ctx.fillStyle = skyWinGrad;
  ctx.fillRect(960, 130, 260, 310);

  // Phố cổ mái ngói Hà Nội bên ngoài cửa sổ
  fillStrokeRoundRect(ctx, 974, 248, 92, 192, 2, '#f9d799', 2.5);
  drawPoly(
    ctx,
    [
      [964, 248],
      [1020, 196],
      [1076, 248],
    ],
    '#d65b41',
    2.5,
  );
  fillStrokeRoundRect(ctx, 1120, 224, 96, 216, 2, '#f4c77c', 2.5);
  drawPoly(
    ctx,
    [
      [1112, 224],
      [1168, 178],
      [1224, 224],
    ],
    '#c74b32',
    2.5,
  );
  // Mái ngói tiền cảnh ngay sát dưới cửa sổ + rãnh ngói
  fillStrokeRoundRect(ctx, 1004, 342, 152, 98, 2, '#fff0cc', 2.5);
  drawPoly(
    ctx,
    [
      [982, 342],
      [1080, 276],
      [1178, 342],
    ],
    '#e06a4a',
    3,
  );
  ctx.strokeStyle = 'rgba(59, 40, 32, 0.45)';
  ctx.lineWidth = 2;
  for (let rx = 1008; rx <= 1152; rx += 16) {
    ctx.beginPath();
    ctx.moveTo(1080, 278);
    ctx.lineTo(rx, 342);
    ctx.stroke();
  }
  // Cột điện & dây điện phố cổ đặc trưng Hà Nội
  ctx.strokeStyle = '#5c463a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1188, 148);
  ctx.lineTo(1188, 440);
  ctx.stroke();
  ctx.lineWidth = 2.2;
  for (const wy of [165, 184, 205]) {
    ctx.beginPath();
    ctx.moveTo(960, wy - 6);
    ctx.quadraticCurveTo(1080, wy + 22, 1188, wy);
    ctx.stroke();
  }

  // Bệ cửa sổ gỗ 3D
  fillStrokeRoundRect(ctx, 946, 440, 288, 22, 6, '#c8874e', 3.5);
  // Hai cánh cửa sổ mở ra hai bên theo phối cảnh
  const drawWindowWing = (x1: number, x2: number, yOuterTop: number, yOuterBot: number) => {
    drawPoly(
      ctx,
      [
        [x1, yOuterTop],
        [x2, 126],
        [x2, 444],
        [x1, yOuterBot],
      ],
      '#b57542',
      3.5,
    );
    const xm = (x1 + x2) / 2;
    ctx.fillStyle = 'rgba(215, 242, 255, 0.58)';
    for (let r = 0; r < 3; r++) {
      const t1 = 0.08 + r * 0.3;
      const t2 = t1 + 0.24;
      const yl1 = yOuterTop + (yOuterBot - yOuterTop) * t1;
      const yl2 = yOuterTop + (yOuterBot - yOuterTop) * t2;
      const yr1 = 126 + 318 * t1;
      const yr2 = 126 + 318 * t2;
      drawPoly(
        ctx,
        [
          [x1 + (xm - x1) * 0.22, yl1],
          [x2 - (x2 - xm) * 0.22, yr1],
          [x2 - (x2 - xm) * 0.22, yr2],
          [x1 + (xm - x1) * 0.22, yl2],
        ],
        'rgba(220, 245, 255, 0.65)',
        2,
      );
    }
  };
  drawWindowWing(868, 956, 98, 468);
  drawWindowWing(1312, 1224, 98, 468);

  // Vệt nắng vàng xiên rọi từ cửa sổ qua tường và giường
  ctx.save();
  const beamGrad = ctx.createLinearGradient(960, 140, 320, 740);
  beamGrad.addColorStop(0, 'rgba(255, 242, 185, 0.42)');
  beamGrad.addColorStop(1, 'rgba(255, 242, 185, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(956, 136);
  ctx.lineTo(956, 442);
  ctx.lineTo(240, 820);
  ctx.lineTo(150, 560);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 4. Decor Toca Life: Bảng bần ghim ảnh Polaroid + Kệ sách treo tường + Dây đèn vàng
  // Bảng ghim Polaroid (420..655, 165..345)
  fillStrokeRoundRect(ctx, 422, 166, 230, 172, 12, '#a86e43', 3.5);
  fillStrokeRoundRect(ctx, 434, 178, 206, 148, 8, '#dfad78', 2.5);
  for (const [px, py, rot, col] of [
    [452, 192, -0.08, '#95d5b2'],
    [522, 198, 0.06, '#8ecae6'],
    [580, 190, -0.05, '#ffcad4'],
  ] as const) {
    ctx.save();
    ctx.translate(px + 24, py + 28);
    ctx.rotate(rot);
    fillStrokeRoundRect(ctx, -24, -28, 48, 56, 4, '#fffdf7', 2);
    fillStrokeRoundRect(ctx, -18, -22, 36, 32, 2, col, 1.5);
    ctx.fillStyle = '#ff6f59';
    ctx.beginPath();
    ctx.arc(0, -24, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Tờ note vàng nhỏ trên bảng
  fillStrokeRoundRect(ctx, 466, 266, 46, 42, 4, '#ffe17d', 2);

  // Kệ gỗ treo tường & sách màu pastel (680..835, 265..305)
  fillStrokeRoundRect(ctx, 682, 286, 148, 18, 6, '#b57b4e', 3);
  fillStrokeRoundRect(ctx, 696, 232, 22, 54, 4, '#ff6f59', 2.5);
  fillStrokeRoundRect(ctx, 720, 238, 20, 48, 4, '#ffca4b', 2.5);
  fillStrokeRoundRect(ctx, 742, 228, 22, 58, 4, '#3aaed8', 2.5);
  // Chậu cây mini rủ trên kệ
  fillStrokeRoundRect(ctx, 778, 250, 36, 36, 8, '#f4a261', 2.5);
  ctx.fillStyle = '#38b27b';
  for (const [vx, vy] of [
    [796, 244],
    [784, 252],
    [808, 254],
    [814, 280],
    [810, 304],
  ]) {
    ctx.beginPath();
    ctx.arc(vx, vy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Dây đèn vàng ấm áp treo dọc mép trần tường sau (355..1350)
  ctx.strokeStyle = '#5c3c2c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(355, 84);
  ctx.quadraticCurveTo(605, 134, 855, 84);
  ctx.quadraticCurveTo(1102, 134, 1350, 84);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const lx = 365 + t * 975;
    const wave = Math.sin((t * 2) % 1 === 0 ? 0 : (t * 2) * Math.PI);
    const ly = 86 + Math.abs(Math.sin(t * Math.PI * 2)) * 28;
    const lg = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 28);
    lg.addColorStop(0, 'rgba(255, 224, 118, 0.85)');
    lg.addColorStop(1, 'rgba(255, 224, 118, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ly + 8, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = wave >= 0 ? '#fff3a8' : '#ffe07d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lx, ly + 8, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 5. Giường ngủ 2.5D nghiêng + Tủ đầu giường + Cây chuối cảnh + Gấu bông Toca (Trái)
  drawSoftShadow(ctx, 515, 738, 345, 58, 0.24);

  // Đầu giường gỗ nghiêng theo tường trái
  drawPoly(
    ctx,
    [
      [205, 540],
      [392, 435],
      [392, 575],
      [205, 685],
    ],
    '#a36c42',
    3.5,
  );
  drawPoly(
    ctx,
    [
      [205, 540],
      [392, 435],
      [414, 444],
      [228, 550],
    ],
    '#c88a55',
    3,
  );

  // Thân giường 3D & Nệm kem phồng
  drawPoly(
    ctx,
    [
      [212, 675],
      [682, 675],
      [858, 588],
      [858, 646],
      [682, 742],
      [212, 742],
    ],
    '#9a633b',
    3.5,
  );
  // Chân giường
  fillStrokeRoundRect(ctx, 666, 732, 24, 24, 4, '#704426', 3);
  fillStrokeRoundRect(ctx, 822, 642, 22, 22, 4, '#704426', 3);

  // Đệm kem mặt trên
  drawPoly(
    ctx,
    [
      [226, 560],
      [412, 488],
      [856, 546],
      [682, 684],
      [226, 684],
    ],
    '#fff6df',
    3.5,
  );

  // Gối phồng mềm 3 tông màu
  ctx.save();
  ctx.fillStyle = '#fff0cc';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(322, 550, 82, 38, -0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(314, 538, 52, 16, -0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gấu bông Toca nhỏ ôm gối ngủ
  ctx.save();
  ctx.fillStyle = '#c88d55';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(412, 514, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(400, 502, 6, 0, Math.PI * 2);
  ctx.arc(424, 502, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe5ba';
  ctx.beginPath();
  ctx.ellipse(412, 517, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Chăn ga cam đất mềm rủ xuống thành giường (3 tầng sáng/tối)
  const duvetGrad = ctx.createLinearGradient(390, 520, 810, 680);
  duvetGrad.addColorStop(0, '#ff886b');
  duvetGrad.addColorStop(0.55, '#e8644a');
  duvetGrad.addColorStop(1, '#c94c34');
  ctx.beginPath();
  ctx.moveTo(395, 532);
  ctx.bezierCurveTo(490, 512, 720, 520, 858, 556);
  ctx.lineTo(858, 616);
  ctx.bezierCurveTo(780, 650, 720, 682, 682, 706);
  ctx.lineTo(445, 702);
  ctx.bezierCurveTo(410, 668, 365, 622, 395, 532);
  ctx.closePath();
  ctx.fillStyle = duvetGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Nếp gấp mềm trên chăn
  ctx.strokeStyle = 'rgba(138, 42, 24, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(475, 578);
  ctx.quadraticCurveTo(565, 608, 635, 646);
  ctx.moveTo(575, 548);
  ctx.quadraticCurveTo(675, 576, 745, 608);
  ctx.stroke();

  // Tủ đầu giường 3D góc trái + Đèn ngủ + Sách (135..290, 605..790)
  drawPoly(
    ctx,
    [
      [148, 612],
      [255, 582],
      [295, 608],
      [188, 638],
    ],
    '#d49862',
    3,
  );
  drawPoly(
    ctx,
    [
      [148, 612],
      [188, 638],
      [188, 765],
      [148, 738],
    ],
    '#a36c42',
    3,
  );
  drawPoly(
    ctx,
    [
      [188, 638],
      [295, 608],
      [295, 734],
      [188, 765],
    ],
    '#ba7d4c',
    3,
  );
  // Ngăn kéo & Đèn ngủ
  fillStrokeRoundRect(ctx, 204, 648, 74, 34, 4, '#c98e5b', 2.5);
  ctx.fillStyle = '#ffe17d';
  ctx.beginPath();
  ctx.arc(241, 665, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  fillStrokeRoundRect(ctx, 198, 588, 36, 22, 6, '#ffe07d', 2.5);

  // Cây chuối cảnh nhiệt đới rậm rạp góc trái (x: 20..210, y: 345..835)
  drawSoftShadow(ctx, 108, 816, 74, 22, 0.25);
  const leafConfigs = [
    { x: 96, y: 500, rx: 28, ry: 95, rot: -0.58, col: '#2d8058' },
    { x: 146, y: 492, rx: 30, ry: 98, rot: 0.48, col: '#2d8058' },
    { x: 64, y: 545, rx: 26, ry: 82, rot: -0.98, col: '#38b27b' },
    { x: 174, y: 552, rx: 24, ry: 78, rot: 0.92, col: '#38b27b' },
    { x: 118, y: 458, rx: 32, ry: 105, rot: 0.04, col: '#4fd193' },
  ];
  for (const lf of leafConfigs) {
    ctx.save();
    ctx.translate(lf.x, lf.y);
    ctx.rotate(lf.rot);
    ctx.fillStyle = lf.col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, lf.rx, lf.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 248, 220, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -lf.ry + 12);
    ctx.lineTo(0, lf.ry - 12);
    ctx.stroke();
    ctx.restore();
  }
  // Chậu đất nung 3D
  drawPoly(
    ctx,
    [
      [64, 710],
      [152, 710],
      [140, 816],
      [76, 816],
    ],
    '#dd724a',
    3.5,
  );
  fillStrokeRoundRect(ctx, 56, 694, 104, 24, 8, '#f0865c', 3.5);

  // 6. Bàn học gỗ 3D phối cảnh (925..1355, 505..725) + Sổ mở + Cốc + Đèn
  drawSoftShadow(ctx, 1140, 724, 215, 36, 0.2);
  // Chân bàn trái & hộc tủ bên phải
  fillStrokeRoundRect(ctx, 945, 558, 22, 162, 4, '#9a633b', 3);
  fillStrokeRoundRect(ctx, 985, 545, 18, 134, 4, '#7d4e2d', 3);
  fillStrokeRoundRect(ctx, 1190, 556, 136, 162, 8, '#b57b4e', 3.5);
  fillStrokeRoundRect(ctx, 1206, 574, 104, 46, 6, '#dc9e67', 2.5);
  fillStrokeRoundRect(ctx, 1206, 632, 104, 68, 6, '#dc9e67', 2.5);
  // Mặt bàn 3D có độ dày
  drawPoly(
    ctx,
    [
      [956, 504],
      [1330, 504],
      [1358, 560],
      [924, 560],
    ],
    '#df9e62',
    3.5,
  );
  fillStrokeRoundRect(ctx, 924, 556, 434, 18, 4, '#b57b4e', 3.5);

  // Cuốn sổ mở (x: 1065) & cốc trà (x: 1205) & đèn bàn cam đất (x: 1310)
  drawPoly(
    ctx,
    [
      [1035, 520],
      [1072, 514],
      [1074, 544],
      [1032, 548],
    ],
    '#fffdf8',
    2.5,
  );
  drawPoly(
    ctx,
    [
      [1072, 514],
      [1108, 520],
      [1112, 548],
      [1074, 544],
    ],
    '#f6ecd4',
    2.5,
  );
  fillStrokeRoundRect(ctx, 1196, 510, 26, 28, 6, '#3aaed8', 2.5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1312, 524);
  ctx.lineTo(1326, 462);
  ctx.lineTo(1292, 432);
  ctx.stroke();
  fillStrokeRoundRect(ctx, 1292, 520, 42, 12, 6, '#ff6f59', 2.5);
  ctx.fillStyle = '#ff6f59';
  ctx.beginPath();
  ctx.arc(1290, 436, 22, Math.PI * 0.85, Math.PI * 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 7. Tủ lạnh mini xanh pastel Toca (1368..1485, 516..765) & Khay mây cho sầu riêng
  drawSoftShadow(ctx, 1428, 768, 68, 22, 0.22);
  const fridgeGrad = ctx.createLinearGradient(1368, 516, 1485, 765);
  fridgeGrad.addColorStop(0, '#c6f1e7');
  fridgeGrad.addColorStop(1, '#79c9bc');
  fillStrokeRoundRect(ctx, 1368, 516, 116, 244, 20, fridgeGrad, 3.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1386, 542);
  ctx.lineTo(1386, 622);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1372, 608);
  ctx.lineTo(1480, 608);
  ctx.stroke();
  fillStrokeRoundRect(ctx, 1384, 628, 12, 48, 6, '#fff8ea', 2.5);
  // Khay mây đan đặt dưới cạnh tủ lạnh (1428, 756)
  fillStrokeRoundRect(ctx, 1378, 738, 102, 42, 14, '#e5b77a', 3);

  // 8. Phòng tắm gạch xanh ngọc bóng thụt sâu qua khung cửa gỗ (1505..1875, 110..785)
  fillStrokeRoundRect(ctx, 1502, 110, 376, 675, 4, '#9a633b', 4);
  // Gạch tường sau phòng tắm (aqua pastel + phản chiếu sáng)
  const bathBackGrad = ctx.createLinearGradient(1532, 142, 1742, 745);
  bathBackGrad.addColorStop(0, '#a3dfd9');
  bathBackGrad.addColorStop(1, '#68b4ae');
  ctx.fillStyle = bathBackGrad;
  ctx.fillRect(1532, 142, 210, 560);

  // Tường phải nghiêng trong phòng tắm
  const bathSideGrad = ctx.createLinearGradient(1742, 142, 1852, 745);
  bathSideGrad.addColorStop(0, '#78c3bd');
  bathSideGrad.addColorStop(1, '#559c96');
  drawPoly(
    ctx,
    [
      [1742, 142],
      [1852, 142],
      [1852, 780],
      [1742, 702],
    ],
    bathSideGrad,
    3,
  );
  // Sàn gạch men phòng tắm phối cảnh
  drawPoly(
    ctx,
    [
      [1532, 702],
      [1742, 702],
      [1852, 780],
      [1532, 780],
    ],
    '#87cfc9',
    3,
  );
  // Đường ron gạch bóng kính
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let gx = 1584; gx < 1742; gx += 52) {
    ctx.beginPath();
    ctx.moveTo(gx, 142);
    ctx.lineTo(gx, 702);
    ctx.stroke();
  }
  for (let gy = 195; gy < 702; gy += 54) {
    ctx.beginPath();
    ctx.moveTo(1532, gy);
    ctx.lineTo(1742, gy);
    ctx.lineTo(1852, gy + 26);
    ctx.stroke();
  }

  // Cửa gỗ mở hé mép trái
  drawPoly(
    ctx,
    [
      [1526, 134],
      [1568, 152],
      [1568, 760],
      [1526, 782],
    ],
    '#c88852',
    3.5,
  );

  // Bình nóng lạnh Toca bo tròn ở tường sau phòng tắm (1658, 182..326)
  const heaterGrad = ctx.createLinearGradient(1596, 182, 1718, 326);
  heaterGrad.addColorStop(0, '#ffffff');
  heaterGrad.addColorStop(1, '#dce7eb');
  fillStrokeRoundRect(ctx, 1598, 182, 120, 146, 26, heaterGrad, 3.5);
  fillStrokeRoundRect(ctx, 1622, 276, 72, 34, 8, '#eef4f7', 2);
  ctx.strokeStyle = '#ff6f59';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1636, 328);
  ctx.lineTo(1636, 368);
  ctx.stroke();
  ctx.strokeStyle = '#3aaed8';
  ctx.beginPath();
  ctx.moveTo(1682, 328);
  ctx.lineTo(1682, 368);
  ctx.stroke();

  // Gương bầu dục & Bồn rửa mặt sứ 3D trên tường phải phòng tắm (x: 1712..1846)
  drawPoly(
    ctx,
    [
      [1776, 272],
      [1842, 250],
      [1842, 434],
      [1776, 456],
    ],
    '#d9f4fa',
    3.5,
  );
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(1792, 315);
  ctx.lineTo(1826, 290);
  ctx.moveTo(1792, 360);
  ctx.lineTo(1826, 335);
  ctx.stroke();

  // Chậu rửa mặt sứ + Ống xả chữ U + Vòi inox
  ctx.strokeStyle = '#8fa4ad';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(1782, 545);
  ctx.lineTo(1782, 595);
  ctx.quadraticCurveTo(1782, 622, 1814, 608);
  ctx.lineTo(1846, 608);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(1778, 520, 62, 34, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c5d9df';
  ctx.beginPath();
  ctx.ellipse(1776, 515, 42, 18, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Vòi nước inox
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(1804, 514);
  ctx.lineTo(1804, 480);
  ctx.quadraticCurveTo(1788, 466, 1776, 484);
  ctx.stroke();

  // Thảm chùi chân Toca trước cửa phòng tắm (cho đôi dép tổ ong tại 1655, 760)
  fillStrokeRoundRect(ctx, 1554, 730, 202, 64, 24, '#ffd773', 3.5);
  fillStrokeRoundRect(ctx, 1570, 742, 170, 40, 16, '#fff2c2', 2.5);

  return c;
}

/**
 * CẢNH 2: Sân Bay Nội Bài 2.5D Dollhouse Toca Life (Quầy cà phê góc trái, Vách kính đường băng, Bảng LED, Check-in, Cân, Máy soi X-Quang)
 */
function drawAirportNoibaiBackdrop(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(1920, 1080);

  // 1. Bầu trời bình minh ấm & Vùng đường băng phía sau vách kính (chừa không gian y=350..470 cho máy bay động lăn bánh!)
  const skyGrad = ctx.createLinearGradient(0, 70, 0, 520);
  skyGrad.addColorStop(0, '#62b8e8');
  skyGrad.addColorStop(0.65, '#bae6f7');
  skyGrad.addColorStop(1, '#fff0c7');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1920, 690);

  drawCloudBank(ctx, 560, 220, 1.15);
  drawCloudBank(ctx, 1050, 175, 0.95);
  drawCloudBank(ctx, 1560, 215, 1.25);

  // Núi mờ xa & dải cỏ sân bay + tarmac đường băng
  ctx.fillStyle = '#7bb8b4';
  drawPoly(
    ctx,
    [
      [240, 415],
      [620, 325],
      [1040, 390],
      [1480, 315],
      [1920, 385],
      [1920, 455],
      [240, 455],
    ],
    '#82bfae',
    0,
  );
  ctx.fillStyle = '#7ac278';
  ctx.fillRect(240, 442, 1680, 32);
  ctx.fillStyle = '#768594';
  ctx.fillRect(240, 474, 1680, 165);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.setLineDash([34, 24]);
  ctx.beginPath();
  ctx.moveTo(240, 564);
  ctx.lineTo(1920, 564);
  ctx.stroke();
  ctx.setLineDash([]);

  // Đài kiểm soát không lưu Nội Bài ở đằng xa (x: 475)
  fillStrokeRoundRect(ctx, 462, 315, 30, 158, 6, '#f6f8fa', 3);
  fillStrokeRoundRect(ctx, 434, 268, 86, 48, 12, '#e2edf2', 3);
  fillStrokeRoundRect(ctx, 444, 278, 66, 20, 4, '#3aaed8', 2.5);
  ctx.fillStyle = '#ff6f59';
  ctx.beginPath();
  ctx.arc(477, 254, 7, 0, Math.PI * 2);
  ctx.fill();

  // Vách kính mái vòm 2.5D nhà ga Nội Bài
  const roofGrad = ctx.createLinearGradient(0, 0, 0, 160);
  roofGrad.addColorStop(0, '#fffaf0');
  roofGrad.addColorStop(1, '#dcebf2');
  ctx.fillStyle = roofGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(1920, 0);
  ctx.lineTo(1920, 162);
  ctx.quadraticCurveTo(960, 58, 0, 162);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Khung thép kính phối cảnh
  ctx.strokeStyle = 'rgba(59, 40, 32, 0.28)';
  ctx.lineWidth = 8;
  for (let kx = 320; kx <= 1760; kx += 288) {
    ctx.beginPath();
    ctx.moveTo(kx, 96);
    ctx.lineTo(kx, 622);
    ctx.stroke();
  }
  fillStrokeRoundRect(ctx, 250, 610, 1670, 92, 0, '#f4e3c3', 3.5);

  // 2. Tường nghiêng bên trái & Quầy "Cà Phê Phin & Bánh Mì" đậm chất Toca (x: 0..295)
  drawPoly(
    ctx,
    [
      [0, 0],
      [295, 118],
      [295, 695],
      [0, 825],
    ],
    '#f9e5c0',
    3.5,
  );
  // Mái hiên sọc cam-kem của quầy cà phê
  for (let i = 0; i < 6; i++) {
    const x1 = 18 + i * 44;
    const x2 = x1 + 44;
    const y1 = 290 + i * 16;
    const y2 = y1 + 16;
    drawPoly(
      ctx,
      [
        [x1, y1],
        [x2, y2],
        [x2 - 8, y2 + 52],
        [x1 - 8, y1 + 52],
      ],
      i % 2 === 0 ? '#ff6f59' : '#fff8ea',
      3,
    );
  }
  fillStrokeRoundRect(ctx, 22, 500, 248, 225, 14, '#c8874e', 3.5);
  fillStrokeRoundRect(ctx, 18, 488, 260, 26, 8, '#ffe082', 3.5);
  // Ly cà phê sữa đá & bảng hiệu nhỏ trên quầy
  fillStrokeRoundRect(ctx, 78, 434, 34, 52, 6, '#a86434', 3);
  fillStrokeRoundRect(ctx, 140, 444, 62, 42, 8, '#38b27b', 3);

  // 3. Sàn đá terrazzo sáng bóng phối cảnh (y: 690..1080)
  const floorGrad = ctx.createLinearGradient(0, 690, 0, 1080);
  floorGrad.addColorStop(0, '#fff3db');
  floorGrad.addColorStop(1, '#ead4b0');
  drawPoly(
    ctx,
    [
      [295, 690],
      [1920, 690],
      [1920, 1080],
      [0, 1080],
      [0, 825],
    ],
    floorGrad,
    3.5,
  );
  ctx.strokeStyle = 'rgba(59, 40, 32, 0.14)';
  ctx.lineWidth = 2.5;
  for (let gx = -160; gx <= 2120; gx += 180) {
    ctx.beginPath();
    ctx.moveTo(960 + (gx - 960) * 0.65, 690);
    ctx.lineTo(gx, 1080);
    ctx.stroke();
  }
  for (const gy of [750, 830, 920, 1018]) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(1920, gy);
    ctx.stroke();
  }

  // Vạch hướng dẫn màu vàng vui mắt
  fillStrokeRoundRect(ctx, 320, 965, 1540, 16, 8, '#ffca4b', 3);

  // 4. Bảng LED Chuyến Bay Bo Tròn Kiểu Toca (610..1310, 52..215)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(745, 0);
  ctx.lineTo(745, 58);
  ctx.moveTo(1175, 0);
  ctx.lineTo(1175, 58);
  ctx.stroke();

  fillStrokeRoundRect(ctx, 608, 52, 704, 164, 22, '#223833', 4.5);
  fillStrokeRoundRect(ctx, 624, 68, 672, 36, 10, '#ffca4b', 3);
  ctx.fillStyle = INK;
  ctx.font = 'bold 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText('✈️  SÂN BAY NỘI BÀI T1  •  CHUYẾN BAY ĐI', 648, 94);
  ctx.font = 'bold 21px "JetBrains Mono", monospace';
  ctx.fillStyle = '#9cf5c8';
  ctx.fillText('VN163   ĐÀ NẴNG (DAD)   07:45   CỬA A2   ĐANG MỞ', 642, 138);
  ctx.fillStyle = '#ffd166';
  ctx.fillText('VJ509   ĐÀ NẴNG (DAD)   02:00   CỬA A4   SIÊU RẺ 5KG', 642, 170);
  ctx.fillStyle = '#9ddff5';
  ctx.fillText('QH103   ĐÀ NẴNG (DAD)   08:30   CỬA B1   ĐÚNG GIỜ', 642, 200);

  // Biển chỉ dẫn kiểu Toca
  fillStrokeRoundRect(ctx, 298, 135, 272, 56, 16, '#3aaed8', 3.5);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText('🎫 QUẦY CHECK-IN', 324, 170);

  fillStrokeRoundRect(ctx, 1365, 135, 336, 56, 16, '#ff6f59', 3.5);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('🔍 SOI CHIẾU AN NINH →', 1390, 170);

  // 5. Quầy Check-in 3D Nổi Khối + Nhân Viên Mặt Đất Dễ Thương (x: 330..925)
  drawSoftShadow(ctx, 628, 722, 305, 30, 0.18);
  fillStrokeRoundRect(ctx, 338, 468, 578, 240, 22, '#fff8ea', 4);
  fillStrokeRoundRect(ctx, 326, 534, 602, 176, 18, '#3aaed8', 4);
  fillStrokeRoundRect(ctx, 326, 522, 602, 26, 10, '#ffca4b', 3.5);

  for (const ax of [465, 745]) {
    // Nhân viên Toca tròn đáng yêu
    fillStrokeRoundRect(ctx, ax - 36, 444, 72, 82, 24, '#247391', 3.5);
    ctx.fillStyle = '#ffe0bd';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(ax, 412, 34, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b2820';
    ctx.beginPath();
    ctx.arc(ax - 12, 412, 4, 0, Math.PI * 2);
    ctx.arc(ax + 12, 412, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eb8b74';
    ctx.beginPath();
    ctx.ellipse(ax, 418, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Màn hình quầy thủ tục
    fillStrokeRoundRect(ctx, ax + 52, 462, 64, 48, 8, '#34495e', 3);
  }

  // 6. Bàn Cân Hành Lý 3D Nổi Khối (x: 1020)
  drawSoftShadow(ctx, 1020, 722, 86, 22, 0.22);
  fillStrokeRoundRect(ctx, 945, 650, 150, 68, 12, '#6c7c85', 3.5);
  fillStrokeRoundRect(ctx, 958, 634, 124, 26, 8, '#d0dce2', 3.5);
  fillStrokeRoundRect(ctx, 1011, 505, 18, 138, 6, '#90a4ae', 3.5);
  fillStrokeRoundRect(ctx, 982, 590, 76, 46, 12, '#ff6f59', 3.5);

  // 7. Máy Soi Chiếu X-Quang 3D & Cổng Từ An Ninh (x: 1200..1850)
  drawSoftShadow(ctx, 1510, 725, 300, 32, 0.2);
  fillStrokeRoundRect(ctx, 1205, 594, 128, 118, 14, '#546e7a', 3.5);
  fillStrokeRoundRect(ctx, 1205, 582, 128, 24, 8, '#37474f', 3.5);
  fillStrokeRoundRect(ctx, 1320, 416, 306, 302, 24, '#e1eaee', 4.5);
  fillStrokeRoundRect(ctx, 1352, 468, 240, 166, 14, '#243238', 4);
  ctx.strokeStyle = '#607d8b';
  ctx.lineWidth = 9;
  for (let rx = 1375; rx < 1580; rx += 22) {
    ctx.beginPath();
    ctx.moveTo(rx, 476);
    ctx.lineTo(rx, 626);
    ctx.stroke();
  }
  // Cổng từ bo tròn Toca bên phải
  fillStrokeRoundRect(ctx, 1660, 386, 158, 334, 22, '#eef3f5', 4.5);
  fillStrokeRoundRect(ctx, 1686, 420, 106, 300, 14, '#92d2e8', 3.5);

  return c;
}

/**
 * CẢNH 3: Cầu Vàng Đà Nẵng Đa Lớp (Núi sương mù, Hai Bàn Tay Đá Rêu Phong Khổng Lồ hướng vào trong, Ván Gỗ Phối Cảnh)
 */
function drawGoldenBridgeBackdrop(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(1920, 1080);

  // 1. Bầu trời Bà Nà trong vắt & Đám mây bình minh xốp mịn
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 720);
  skyGrad.addColorStop(0, '#4ca6d9');
  skyGrad.addColorStop(0.55, '#a4dcf0');
  skyGrad.addColorStop(1, '#fff0c7');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1920, 1080);

  const sunGlow = ctx.createRadialGradient(1120, 195, 25, 1120, 195, 420);
  sunGlow.addColorStop(0, 'rgba(255, 250, 214, 0.95)');
  sunGlow.addColorStop(0.45, 'rgba(255, 230, 145, 0.45)');
  sunGlow.addColorStop(1, 'rgba(255, 230, 145, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(660, 0, 920, 620);

  drawCloudBank(ctx, 260, 175, 1.35);
  drawCloudBank(ctx, 1490, 165, 1.65);
  drawCloudBank(ctx, 1790, 220, 1.2);

  // 4 dãy núi trập trùng sương mù
  const ridges: Array<{ fill: string; pts: Array<[number, number]> }> = [
    {
      fill: '#9cc8c2',
      pts: [
        [0, 445],
        [340, 340],
        [720, 435],
        [1080, 325],
        [1480, 415],
        [1920, 330],
        [1920, 760],
        [0, 760],
      ],
    },
    {
      fill: '#6ca895',
      pts: [
        [0, 520],
        [290, 415],
        [640, 515],
        [980, 398],
        [1360, 508],
        [1740, 385],
        [1920, 448],
        [1920, 760],
        [0, 760],
      ],
    },
    {
      fill: '#418566',
      pts: [
        [0, 585],
        [380, 488],
        [760, 585],
        [1160, 492],
        [1560, 575],
        [1920, 510],
        [1920, 760],
        [0, 760],
      ],
    },
  ];
  for (const r of ridges) {
    drawPoly(ctx, r.pts, r.fill, 0);
  }

  // Lớp sương mù trắng mờ đọng giữa thung lũng
  const mistGrad = ctx.createLinearGradient(0, 450, 0, 670);
  mistGrad.addColorStop(0, 'rgba(255, 250, 236, 0)');
  mistGrad.addColorStop(0.55, 'rgba(255, 250, 236, 0.52)');
  mistGrad.addColorStop(1, 'rgba(255, 250, 236, 0.1)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 450, 1920, 230);

  // Dây cáp treo chéo (cabin chuyển động thật sẽ do GoldenBridgeCheckinScene vẽ đè!)
  ctx.strokeStyle = 'rgba(59, 40, 32, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 285);
  ctx.lineTo(1920, 145);
  ctx.stroke();

  // 2. Hai Bàn Tay Đá Khổng Lồ Rêu Phong hướng ngón cái vào trong giống golden_bridge_bg_v2
  const drawMonumentalHand = (cx: number, flip: number) => {
    ctx.save();
    ctx.translate(cx, 690);
    ctx.scale(flip, 1);

    // 4 ngón tay đá khổng lồ phía sau lan can
    const fingers = [
      { x: -165, topY: -325, w: 68 },
      { x: -92, topY: -415, w: 74 },
      { x: -12, topY: -380, w: 72 },
      { x: 66, topY: -315, w: 66 },
    ];
    for (const f of fingers) {
      const fg = ctx.createLinearGradient(f.x, f.topY, f.x + f.w, 120);
      fg.addColorStop(0, '#cec7b6');
      fg.addColorStop(0.6, '#a59f92');
      fg.addColorStop(1, '#7e7a70');
      fillStrokeRoundRect(ctx, f.x, f.topY, f.w, 430, 32, fg, 4);
      // Móng tay đá khắc chìm & vết nứt
      fillStrokeRoundRect(ctx, f.x + 12, f.topY + 18, f.w - 24, 34, 12, '#bfb8a6', 2.5);
      ctx.strokeStyle = 'rgba(59, 40, 32, 0.48)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.x + 16, f.topY + 115);
      ctx.lineTo(f.x + f.w - 18, f.topY + 132);
      ctx.moveTo(f.x + 22, f.topY + 190);
      ctx.lineTo(f.x + f.w - 12, f.topY + 182);
      ctx.stroke();
    }

    // Lòng bàn tay & cổ tay nâng gầm cầu
    const palmGrad = ctx.createLinearGradient(-150, -140, 180, 320);
    palmGrad.addColorStop(0, '#c2bba9');
    palmGrad.addColorStop(0.55, '#9d978a');
    palmGrad.addColorStop(1, '#757168');
    drawPoly(
      ctx,
      [
        [-195, -105],
        [130, -145],
        [245, 390],
        [15, 390],
        [-165, 65],
      ],
      palmGrad,
      4,
    );

    // Ngón cái mập hướng vào trong nâng đỡ Cầu Vàng
    const thumbGrad = ctx.createLinearGradient(35, -240, 175, -20);
    thumbGrad.addColorStop(0, '#d8d1c0');
    thumbGrad.addColorStop(1, '#989285');
    ctx.save();
    ctx.translate(105, -125);
    ctx.rotate(0.45);
    fillStrokeRoundRect(ctx, -42, -110, 84, 210, 40, thumbGrad, 4);
    fillStrokeRoundRect(ctx, -26, -92, 52, 42, 14, '#c4bda9', 2.5);
    ctx.restore();

    // Rêu xanh phủ tự nhiên trên các khe đá
    ctx.fillStyle = '#5c914d';
    for (const [mx, my, rx, ry] of [
      [-125, -210, 26, 48],
      [-55, -280, 32, 42],
      [25, -140, 44, 28],
      [98, -75, 48, 32],
      [-45, 18, 56, 30],
    ]) {
      ctx.beginPath();
      ctx.ellipse(mx, my, rx, ry, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  drawMonumentalHand(415, 1);
  drawMonumentalHand(1505, -1);

  // 3. Lan can mạ vàng lấp lánh & Hoa cúc tím Lobelia
  ctx.fillStyle = '#6f4eb8';
  ctx.fillRect(0, 682, 1920, 36);
  ctx.fillStyle = '#9f82eb';
  for (let fx = 22; fx < 1920; fx += 44) {
    ctx.beginPath();
    ctx.arc(fx, 694, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  const railGrad = ctx.createLinearGradient(0, 588, 0, 616);
  railGrad.addColorStop(0, '#fff2ad');
  railGrad.addColorStop(0.5, '#f5bf3d');
  railGrad.addColorStop(1, '#c78816');
  fillStrokeRoundRect(ctx, 0, 588, 1920, 26, 4, railGrad, 4);
  fillStrokeRoundRect(ctx, 0, 672, 1920, 20, 4, '#d99a1e', 4);
  for (let bx = 26; bx < 1920; bx += 52) {
    fillStrokeRoundRect(ctx, bx, 612, 12, 62, 2, '#f7ce54', 2.5);
  }

  // 4. Mặt cầu ván gỗ lim phối cảnh tụ vào giữa (712..1080)
  const deckGrad = ctx.createLinearGradient(0, 712, 0, 1080);
  deckGrad.addColorStop(0, '#e3a556');
  deckGrad.addColorStop(0.55, '#c9843b');
  deckGrad.addColorStop(1, '#9e5d24');
  ctx.fillStyle = deckGrad;
  ctx.fillRect(0, 712, 1920, 368);

  // Các nan gỗ hội tụ về tâm xa (960, 180) như golden_bridge_bg_v2
  ctx.strokeStyle = 'rgba(72, 38, 12, 0.45)';
  ctx.lineWidth = 3;
  for (let i = -14; i <= 14; i++) {
    const topX = 960 + i * 84;
    const botX = 960 + i * 165;
    ctx.beginPath();
    ctx.moveTo(topX, 712);
    ctx.lineTo(botX, 1080);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 712);
  ctx.lineTo(1920, 712);
  ctx.stroke();

  // Mép dầm gỗ tiền cảnh dưới chân cầu
  fillStrokeRoundRect(ctx, 0, 1018, 1920, 62, 0, '#854e20', 4);

  return c;
}

export function preloadSceneBackdrop(scene: Phaser.Scene, key: VectorBackdropKey): void {
  const queueImg = (texKey: string, url: string) => {
    if (!scene.textures.exists(texKey)) {
      scene.load.image(texKey, url);
    }
  };

  if (key === 'bg_home_hanoi') {
    queueImg('bg_home_sky_rooftops', '/assets/backdrops/bg_home_sky_rooftops_4k.webp');
    queueImg('bg_home_hanoi_room', '/assets/backdrops/bg_home_hanoi_room_4k.webp');
    queueImg('bg_home_hanoi', '/assets/backdrops/bg_home_hanoi.jpg');
  } else if (key === 'bg_airport_noibai') {
    queueImg('bg_airport_exterior', '/assets/backdrops/bg_airport_exterior_4k.webp');
    queueImg('bg_airport_interior', '/assets/backdrops/bg_airport_interior_4k.webp');
    queueImg('bg_airport_noibai', '/assets/backdrops/bg_airport_noibai.jpg');
  } else {
    queueImg('bg_bridge_sky_mountains', '/assets/backdrops/bg_bridge_sky_mountains_4k.webp');
    queueImg('bg_bridge_deck_hands', '/assets/backdrops/bg_bridge_deck_hands_4k.webp');
    queueImg('bg_golden_bridge', '/assets/backdrops/bg_golden_bridge.jpg');
  }
}

export function registerVectorBackdrop(scene: Phaser.Scene, key: VectorBackdropKey): void {
  if (scene.textures.exists(key)) return;
  let canvas: HTMLCanvasElement;
  if (key === 'bg_home_hanoi') {
    canvas = drawHomeHanoiBackdrop();
  } else if (key === 'bg_airport_noibai') {
    canvas = drawAirportNoibaiBackdrop();
  } else {
    canvas = drawGoldenBridgeBackdrop();
  }
  scene.textures.addCanvas(key, canvas);
}
