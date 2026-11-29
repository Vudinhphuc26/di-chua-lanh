import type Phaser from 'phaser';

const INK = '#3b2820';
const thumbCache = new Map<string, string>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  return [c, ctx];
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawInk(
  ctx: CanvasRenderingContext2D,
  fill: string | CanvasGradient,
  lineWidth = 5,
): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

/**
 * Vẽ 12 đồ vật nổi khối 3D kiểu Toca Life World (180x180) — có bóng đổ mềm, nếp vải, phản chiếu kính.
 */
function drawItemToCanvas(itemId: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(180, 180);

  // Đổ bóng tiếp xúc mềm xuống mặt bàn/giường/sàn
  ctx.fillStyle = 'rgba(59, 40, 32, 0.24)';
  ctx.beginPath();
  ctx.ellipse(90, 152, 54, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (itemId) {
    case 'cccd': {
      ctx.save();
      ctx.translate(90, 96);
      ctx.rotate(-0.08);
      // Độ dày cạnh thẻ 3D
      roundRectPath(ctx, -62, -34, 128, 82, 14);
      drawInk(ctx, '#9ec9af', 4.5);
      const cardGrad = ctx.createLinearGradient(-64, -40, 64, 42);
      cardGrad.addColorStop(0, '#f4fcf6');
      cardGrad.addColorStop(1, '#d3eedc');
      roundRectPath(ctx, -64, -40, 128, 82, 14);
      drawInk(ctx, cardGrad);
      // Chip vàng óng & ảnh chân dung mini
      roundRectPath(ctx, -50, -8, 24, 18, 4);
      drawInk(ctx, '#ffd24c', 3);
      roundRectPath(ctx, -52, 14, 28, 22, 6);
      drawInk(ctx, '#3aaed8', 3);
      ctx.fillStyle = '#ff6f59';
      ctx.beginPath();
      ctx.arc(-44, -23, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2e7d5b';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-14, -18);
      ctx.lineTo(50, -18);
      ctx.moveTo(-14, -2);
      ctx.lineTo(44, -2);
      ctx.moveTo(-14, 14);
      ctx.lineTo(36, 14);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case 'ao_hoa_chuoi': {
      // Áo sơ mi hoa chuối vắt tự nhiên có độ phồng & nếp vải
      const g = ctx.createLinearGradient(25, 36, 155, 148);
      g.addColorStop(0, '#ffd466');
      g.addColorStop(1, '#f29f24');
      ctx.beginPath();
      ctx.moveTo(56, 36);
      ctx.quadraticCurveTo(90, 44, 124, 36);
      ctx.lineTo(156, 74);
      ctx.lineTo(136, 96);
      ctx.lineTo(120, 82);
      ctx.quadraticCurveTo(124, 118, 122, 146);
      ctx.quadraticCurveTo(90, 152, 58, 146);
      ctx.quadraticCurveTo(56, 118, 60, 82);
      ctx.lineTo(44, 96);
      ctx.lineTo(24, 74);
      ctx.closePath();
      drawInk(ctx, g);
      // Cổ bẻ & nếp vải bóng
      ctx.fillStyle = '#fff3cf';
      ctx.beginPath();
      ctx.moveTo(64, 36);
      ctx.lineTo(90, 64);
      ctx.lineTo(116, 36);
      ctx.closePath();
      drawInk(ctx, '#fff3cf', 3.5);
      // Lá chuối & hoa đỏ nổi khối
      ctx.fillStyle = '#38b27b';
      ctx.beginPath();
      ctx.ellipse(106, 74, 15, 6.5, 0.5, 0, Math.PI * 2);
      ctx.ellipse(76, 110, 15, 6.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff6f59';
      for (const [fx, fy] of [
        [78, 76],
        [104, 100],
        [82, 128],
      ]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'ao_khoac_gio': {
      // Áo khoác gió dày gập phồng 3D kiểu Toca
      const g = ctx.createLinearGradient(30, 34, 150, 148);
      g.addColorStop(0, '#5ec8ee');
      g.addColorStop(1, '#2687ad');
      ctx.beginPath();
      ctx.moveTo(56, 36);
      ctx.quadraticCurveTo(90, 20, 124, 36);
      ctx.lineTo(154, 86);
      ctx.lineTo(132, 104);
      ctx.lineTo(120, 86);
      ctx.lineTo(122, 148);
      ctx.quadraticCurveTo(90, 154, 58, 148);
      ctx.lineTo(60, 86);
      ctx.lineTo(48, 104);
      ctx.lineTo(26, 86);
      ctx.closePath();
      drawInk(ctx, g);
      // Khóa kéo + mũ áo nổi khối
      ctx.strokeStyle = '#ffd24c';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(90, 42);
      ctx.lineTo(90, 148);
      ctx.stroke();
      roundRectPath(ctx, 64, 102, 18, 22, 5);
      drawInk(ctx, '#1b6482', 3.5);
      roundRectPath(ctx, 98, 102, 18, 22, 5);
      drawInk(ctx, '#1b6482', 3.5);
      break;
    }
    case 'ao_ba_lo': {
      // Chồng 3 áo thun ba lỗ gấp nổi 3D trên giường
      const layers = [
        { dy: 14, col: '#ffca4b' },
        { dy: 7, col: '#84d2f6' },
        { dy: 0, col: '#fff9ec' },
      ];
      for (const l of layers) {
        roundRectPath(ctx, 42, 48 + l.dy, 96, 82, 14);
        drawInk(ctx, l.col, 4.5);
      }
      ctx.fillStyle = '#3aaed8';
      ctx.fillRect(50, 74, 80, 14);
      ctx.fillStyle = '#ff6f59';
      ctx.fillRect(50, 94, 80, 8);
      break;
    }
    case 'ao_len_cuu': {
      const g = ctx.createLinearGradient(30, 28, 150, 144);
      g.addColorStop(0, '#ff8e7a');
      g.addColorStop(1, '#d94832');
      ctx.beginPath();
      ctx.moveTo(68, 28);
      ctx.lineTo(112, 28);
      ctx.lineTo(116, 48);
      ctx.lineTo(148, 88);
      ctx.lineTo(128, 106);
      ctx.lineTo(118, 86);
      ctx.lineTo(118, 144);
      ctx.quadraticCurveTo(90, 150, 62, 144);
      ctx.lineTo(62, 86);
      ctx.lineTo(52, 106);
      ctx.lineTo(32, 88);
      ctx.lineTo(64, 48);
      ctx.closePath();
      drawInk(ctx, g);
      ctx.strokeStyle = '#ffe5dc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(68, 80);
      ctx.lineTo(112, 80);
      ctx.moveTo(68, 104);
      ctx.lineTo(112, 104);
      ctx.stroke();
      break;
    }
    case 'quan_bo_thung': {
      // Quần bò vắt gấp 3D trên mép giường
      const jg = ctx.createLinearGradient(38, 36, 142, 148);
      jg.addColorStop(0, '#5a84bd');
      jg.addColorStop(1, '#314f7a');
      ctx.beginPath();
      ctx.moveTo(48, 38);
      ctx.lineTo(132, 38);
      ctx.lineTo(144, 148);
      ctx.lineTo(100, 148);
      ctx.lineTo(90, 88);
      ctx.lineTo(80, 148);
      ctx.lineTo(36, 148);
      ctx.closePath();
      drawInk(ctx, jg);
      roundRectPath(ctx, 35, 132, 46, 16, 5);
      drawInk(ctx, '#92b9e8', 3.5);
      roundRectPath(ctx, 99, 132, 46, 16, 5);
      drawInk(ctx, '#92b9e8', 3.5);
      ctx.strokeStyle = '#ffca4b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(52, 50);
      ctx.lineTo(128, 50);
      ctx.stroke();
      break;
    }
    case 'kem_chong_nang': {
      const tg = ctx.createLinearGradient(56, 46, 124, 140);
      tg.addColorStop(0, '#fff7bf');
      tg.addColorStop(1, '#ffd452');
      roundRectPath(ctx, 56, 46, 68, 96, 18);
      drawInk(ctx, tg);
      roundRectPath(ctx, 68, 24, 44, 24, 8);
      drawInk(ctx, '#ff6f59');
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath();
      ctx.arc(90, 90, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(68, 62);
      ctx.lineTo(68, 124);
      ctx.stroke();
      break;
    }
    case 'keo_cat_ga': {
      ctx.beginPath();
      ctx.moveTo(86, 84);
      ctx.lineTo(48, 28);
      ctx.lineTo(68, 28);
      ctx.lineTo(98, 80);
      ctx.closePath();
      drawInk(ctx, '#e4edf2');
      ctx.beginPath();
      ctx.moveTo(94, 84);
      ctx.lineTo(132, 28);
      ctx.lineTo(112, 28);
      ctx.lineTo(82, 80);
      ctx.closePath();
      drawInk(ctx, '#b8c7cf');
      ctx.beginPath();
      ctx.arc(68, 118, 23, 0, Math.PI * 2);
      drawInk(ctx, '#ff6f59');
      ctx.beginPath();
      ctx.arc(112, 118, 23, 0, Math.PI * 2);
      drawInk(ctx, '#ff6f59');
      ctx.fillStyle = '#fff9ec';
      ctx.beginPath();
      ctx.arc(68, 118, 9, 0, Math.PI * 2);
      ctx.arc(112, 118, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'nuoc_mam_500ml': {
      const bg = ctx.createLinearGradient(56, 28, 124, 146);
      bg.addColorStop(0, '#c25927');
      bg.addColorStop(0.5, '#963b14');
      bg.addColorStop(1, '#682409');
      ctx.beginPath();
      ctx.moveTo(76, 26);
      ctx.lineTo(104, 26);
      ctx.lineTo(108, 52);
      ctx.lineTo(124, 68);
      ctx.lineTo(124, 146);
      ctx.lineTo(56, 146);
      ctx.lineTo(56, 68);
      ctx.lineTo(72, 52);
      ctx.closePath();
      drawInk(ctx, bg);
      // Vệt bóng kính dọc thân chai
      ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(68, 72);
      ctx.lineTo(68, 134);
      ctx.stroke();
      roundRectPath(ctx, 73, 18, 34, 14, 5);
      drawInk(ctx, '#ff6f59', 4);
      roundRectPath(ctx, 60, 82, 60, 42, 8);
      drawInk(ctx, '#fff8ea', 3.5);
      ctx.fillStyle = '#ff6f59';
      ctx.beginPath();
      ctx.arc(90, 102, 11, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'sau_rieng_ri6': {
      const dg = ctx.createRadialGradient(74, 76, 8, 90, 96, 62);
      dg.addColorStop(0, '#aed962');
      dg.addColorStop(0.65, '#7eab3f');
      dg.addColorStop(1, '#557d24');
      ctx.beginPath();
      const cx = 90;
      const cy = 96;
      for (let i = 0; i < 20; i++) {
        const a = (i * Math.PI * 2) / 20;
        const r = i % 2 === 0 ? 58 : 44;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      drawInk(ctx, dg);
      roundRectPath(ctx, 84, 20, 13, 24, 6);
      drawInk(ctx, '#795548', 4);
      break;
    }
    case 'cuc_da_3kg': {
      const rg = ctx.createLinearGradient(34, 42, 144, 136);
      rg.addColorStop(0, '#b5c1d1');
      rg.addColorStop(0.55, '#8a96a8');
      rg.addColorStop(1, '#636e80');
      ctx.beginPath();
      ctx.moveTo(42, 118);
      ctx.lineTo(30, 78);
      ctx.lineTo(62, 42);
      ctx.lineTo(118, 38);
      ctx.lineTo(148, 82);
      ctx.lineTo(132, 130);
      ctx.lineTo(72, 136);
      ctx.closePath();
      drawInk(ctx, rg);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(64, 54);
      ctx.lineTo(106, 50);
      ctx.stroke();
      ctx.fillStyle = '#5c914d';
      ctx.beginPath();
      ctx.ellipse(54, 102, 12, 7, -0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'dep_to_ong': {
      const drawOneSandal = (ox: number, oy: number, rot: number) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(rot);
        roundRectPath(ctx, -24, -42, 48, 92, 22);
        drawInk(ctx, '#dec89b', 4);
        roundRectPath(ctx, -24, -48, 48, 92, 22);
        drawInk(ctx, '#fff8ea', 4.5);
        roundRectPath(ctx, -22, -22, 44, 38, 12);
        drawInk(ctx, '#f2e0ba', 3.5);
        ctx.fillStyle = INK;
        for (const [hx, hy] of [
          [-10, -10],
          [0, -10],
          [10, -10],
          [-10, 2],
          [0, 2],
          [10, 2],
        ]) {
          ctx.beginPath();
          ctx.arc(hx, hy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };
      drawOneSandal(66, 94, -0.22);
      drawOneSandal(114, 98, 0.14);
      break;
    }
    default: {
      roundRectPath(ctx, 36, 36, 108, 108, 22);
      drawInk(ctx, '#ffca4b');
    }
  }

  return c;
}

function drawSuitcaseClosedCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(320, 250);
  ctx.fillStyle = 'rgba(59, 40, 32, 0.25)';
  ctx.beginPath();
  ctx.ellipse(160, 214, 130, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  roundRectPath(ctx, 64, 196, 26, 20, 7);
  drawInk(ctx, '#37474f', 4);
  roundRectPath(ctx, 230, 196, 26, 20, 7);
  drawInk(ctx, '#37474f', 4);

  roundRectPath(ctx, 118, 24, 84, 46, 14);
  drawInk(ctx, '#b8c7cf', 5);
  roundRectPath(ctx, 132, 36, 56, 26, 8);
  drawInk(ctx, '#fff8ea', 3.5);

  // Vỏ cứng Toca bo tròn nổi khối + sticker du lịch
  const shellGrad = ctx.createLinearGradient(44, 58, 276, 200);
  shellGrad.addColorStop(0, '#58c8eb');
  shellGrad.addColorStop(1, '#2687ad');
  roundRectPath(ctx, 44, 58, 232, 142, 30);
  drawInk(ctx, shellGrad, 5.5);
  roundRectPath(ctx, 64, 76, 192, 106, 18);
  drawInk(ctx, '#3cb5d9', 3.5);

  roundRectPath(ctx, 90, 58, 22, 142, 5);
  drawInk(ctx, '#ffca4b', 4);
  roundRectPath(ctx, 208, 58, 22, 142, 5);
  drawInk(ctx, '#ffca4b', 4);

  // Sticker ngôi sao & dán nhãn Đà Nẵng
  ctx.fillStyle = '#ff6f59';
  ctx.beginPath();
  ctx.arc(160, 118, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 132, 142, 54, 24, 8);
  drawInk(ctx, '#fff9ec', 3);

  roundRectPath(ctx, 240, 78, 28, 42, 8);
  drawInk(ctx, '#ff6f59', 3.5);
  return c;
}

function drawSuitcaseOpenCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(320, 250);
  ctx.fillStyle = 'rgba(59, 40, 32, 0.25)';
  ctx.beginPath();
  ctx.ellipse(160, 218, 138, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  roundRectPath(ctx, 52, 22, 216, 90, 24);
  drawInk(ctx, '#247391', 5);
  roundRectPath(ctx, 66, 32, 188, 70, 14);
  drawInk(ctx, '#fff5dc', 3.5);
  ctx.strokeStyle = '#ff6f59';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(74, 38);
  ctx.lineTo(246, 96);
  ctx.moveTo(246, 38);
  ctx.lineTo(74, 96);
  ctx.stroke();

  const baseGrad = ctx.createLinearGradient(38, 94, 282, 212);
  baseGrad.addColorStop(0, '#58c8eb');
  baseGrad.addColorStop(1, '#2687ad');
  roundRectPath(ctx, 38, 94, 244, 118, 26);
  drawInk(ctx, baseGrad, 5.5);
  roundRectPath(ctx, 56, 108, 208, 90, 16);
  drawInk(ctx, '#fff9ec', 4);

  roundRectPath(ctx, 72, 122, 72, 56, 12);
  drawInk(ctx, '#ffca4b', 3.5);
  roundRectPath(ctx, 148, 118, 56, 62, 12);
  drawInk(ctx, '#ff6f59', 3.5);
  roundRectPath(ctx, 206, 128, 48, 48, 14);
  drawInk(ctx, '#38b27b', 3.5);

  roundRectPath(ctx, 92, 194, 26, 16, 5);
  drawInk(ctx, '#ffca4b', 3.5);
  roundRectPath(ctx, 202, 194, 26, 16, 5);
  drawInk(ctx, '#ffca4b', 3.5);
  return c;
}

function drawCozyAirplaneCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(384, 256);
  const INK_WARM = '#4a281d';
  ctx.save();
  ctx.translate(192, 132);
  ctx.rotate(-0.11);

  // Cánh sau
  ctx.beginPath();
  ctx.moveTo(14, -18);
  ctx.bezierCurveTo(38, -56, 72, -62, 86, -54);
  ctx.bezierCurveTo(78, -36, 56, -20, 40, -14);
  ctx.closePath();
  const backWingG = ctx.createLinearGradient(14, -62, 86, -14);
  backWingG.addColorStop(0, '#a6c2d1');
  backWingG.addColorStop(1, '#7fa3b8');
  ctx.fillStyle = backWingG;
  ctx.fill();
  ctx.strokeStyle = INK_WARM;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Đuôi đứng xanh biển M's Farm + ngôi sao vàng
  ctx.beginPath();
  ctx.moveTo(-124, -4);
  ctx.bezierCurveTo(-150, -56, -166, -78, -142, -84);
  ctx.bezierCurveTo(-118, -88, -94, -56, -76, -16);
  ctx.closePath();
  const tailG = ctx.createLinearGradient(-156, -84, -84, -8);
  tailG.addColorStop(0, '#41c0e8');
  tailG.addColorStop(1, '#23799c');
  ctx.fillStyle = tailG;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd44f';
  ctx.beginPath();
  ctx.arc(-122, -46, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK_WARM;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Thân máy bay mập mạp bo tròn phong cách storybook
  ctx.beginPath();
  ctx.moveTo(-132, 6);
  ctx.bezierCurveTo(-136, -14, -92, -28, 30, -32);
  ctx.bezierCurveTo(108, -34, 152, -14, 156, 8);
  ctx.bezierCurveTo(156, 30, 108, 42, 24, 42);
  ctx.bezierCurveTo(-92, 42, -130, 24, -132, 6);
  ctx.closePath();
  const bodyG = ctx.createLinearGradient(0, -34, 0, 42);
  bodyG.addColorStop(0, '#fffdf5');
  bodyG.addColorStop(0.55, '#fff3db');
  bodyG.addColorStop(1, '#dfc4a6');
  ctx.fillStyle = bodyG;
  ctx.fill();
  ctx.strokeStyle = INK_WARM;
  ctx.lineWidth = 5.5;
  ctx.stroke();

  // Dải sọc cam-san hô & xanh ngọc dọc thân
  ctx.fillStyle = '#e85a47';
  ctx.beginPath();
  ctx.roundRect(-108, 11, 212, 8, 4);
  ctx.fill();

  // Kính buồng lái cong thân thiện + ánh phản chiếu
  ctx.beginPath();
  ctx.moveTo(96, -16);
  ctx.bezierCurveTo(118, -20, 140, -10, 142, 4);
  ctx.bezierCurveTo(126, 8, 104, 6, 94, 0);
  ctx.closePath();
  const glassG = ctx.createLinearGradient(96, -20, 140, 8);
  glassG.addColorStop(0, '#5fd6fa');
  glassG.addColorStop(1, '#2587ad');
  ctx.fillStyle = glassG;
  ctx.fill();
  ctx.strokeStyle = INK_WARM;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(106, -12);
  ctx.lineTo(124, -9);
  ctx.stroke();

  // Dãy cửa sổ tròn ấm áp
  for (let wx = -74; wx <= 66; wx += 23) {
    ctx.fillStyle = '#4ec4eb';
    ctx.strokeStyle = INK_WARM;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(wx, -10, 14, 15, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(wx + 4, -5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cánh chính phía trước + động cơ tròn dễ thương
  ctx.beginPath();
  ctx.moveTo(-22, 16);
  ctx.bezierCurveTo(-10, 44, 40, 62, 72, 58);
  ctx.bezierCurveTo(78, 52, 44, 24, 16, 14);
  ctx.closePath();
  const wingG = ctx.createLinearGradient(-18, 14, 72, 60);
  wingG.addColorStop(0, '#fff7e5');
  wingG.addColorStop(1, '#ccb092');
  ctx.fillStyle = wingG;
  ctx.fill();
  ctx.strokeStyle = INK_WARM;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Tua-bin dưới cánh
  ctx.fillStyle = '#2b8ead';
  ctx.strokeStyle = INK_WARM;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(-2, 34, 34, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe596';
  ctx.beginPath();
  ctx.arc(30, 45, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  return c;
}

function drawCozyCableCarCanvas(theme: 'red' | 'gold'): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(256, 256);
  const INK_WARM = '#4a281d';
  const mainTop = theme === 'red' ? '#ff7661' : '#ffd85e';
  const mainBot = theme === 'red' ? '#d14130' : '#df9118';

  // Móc kẹp cáp phía trên cùng (neo chuẩn vào dây cáp)
  ctx.strokeStyle = INK_WARM;
  ctx.lineWidth = 6;
  ctx.fillStyle = '#8b6854';
  ctx.beginPath();
  ctx.roundRect(108, 10, 40, 18, 7);
  ctx.fill();
  ctx.stroke();

  // Thanh treo uốn nhẹ
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 28);
  ctx.lineTo(128, 78);
  ctx.stroke();

  // Mái vòm kem ấm áp trên nóc cabin
  ctx.beginPath();
  ctx.moveTo(64, 96);
  ctx.bezierCurveTo(68, 66, 188, 66, 192, 96);
  ctx.closePath();
  ctx.fillStyle = '#fff5db';
  ctx.fill();
  ctx.lineWidth = 5.5;
  ctx.stroke();

  // Thân cabin bo tròn phúng phính 2 sắc độ cel-shading
  ctx.beginPath();
  ctx.moveTo(52, 96);
  ctx.bezierCurveTo(46, 148, 52, 206, 76, 218);
  ctx.bezierCurveTo(108, 226, 148, 226, 180, 218);
  ctx.bezierCurveTo(204, 206, 210, 148, 204, 96);
  ctx.closePath();
  const bodyG = ctx.createLinearGradient(0, 96, 0, 224);
  bodyG.addColorStop(0, mainTop);
  bodyG.addColorStop(1, mainBot);
  ctx.fillStyle = bodyG;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();

  // Viền đai đồng vàng ngang cabin
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.roundRect(54, 174, 148, 14, 6);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Cửa kính lớn xanh ngọc + ánh sáng phản chiếu
  const glassG = ctx.createLinearGradient(68, 108, 188, 168);
  glassG.addColorStop(0, '#c8f4ff');
  glassG.addColorStop(1, '#58b8db');
  ctx.fillStyle = glassG;
  ctx.beginPath();
  ctx.roundRect(68, 108, 120, 56, 16);
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Trụ chia ô kính & sọc sáng kính
  ctx.beginPath();
  ctx.moveTo(128, 108);
  ctx.lineTo(128, 164);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.82)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(82, 118);
  ctx.lineTo(100, 134);
  ctx.moveTo(142, 118);
  ctx.lineTo(160, 134);
  ctx.stroke();

  return c;
}

function drawStarCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(64, 64);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? 26 : 12;
    const x = 32 + Math.cos(a) * r;
    const y = 32 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  drawInk(ctx, '#ffca4b', 3);
  return c;
}

function drawDustCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(48, 48);
  ctx.fillStyle = 'rgba(255, 248, 234, 0.88)';
  ctx.beginPath();
  ctx.arc(24, 24, 17, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function drawMistCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(320, 140);
  const grad = ctx.createRadialGradient(160, 70, 20, 160, 70, 150);
  grad.addColorStop(0, 'rgba(255, 250, 240, 0.52)');
  grad.addColorStop(1, 'rgba(255, 250, 240, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 320, 140);
  return c;
}

function drawConfettiCanvas(): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(32, 32);
  roundRectPath(ctx, 5, 9, 22, 14, 4);
  drawInk(ctx, '#ffffff', 2.5);
  return c;
}

export function registerGameArtTextures(scene: Phaser.Scene, itemIds: string[]): void {
  for (const id of itemIds) {
    const key = `item_${id}`;
    if (!scene.textures.exists(key)) {
      scene.load.image(key, `/assets/props/${key}.png`);
    }
  }
  if (!scene.textures.exists('prop_suitcase_closed')) {
    scene.load.image('prop_suitcase_closed', '/assets/props/prop_suitcase_closed.png');
  }
  if (!scene.textures.exists('prop_suitcase_open')) {
    scene.load.image('prop_suitcase_open', '/assets/props/prop_suitcase_open.png');
  }
  if (!scene.textures.exists('prop_airplane_cozy')) {
    scene.textures.addCanvas('prop_airplane_cozy', drawCozyAirplaneCanvas());
  }
  const outfitIds = [
    'ao_dai_vn',
    'denim_overalls',
    'aloha_beach',
    'hoodie_street',
    'chill_cafe',
    'vip_chic',
  ];
  for (const oid of outfitIds) {
    for (const suffix of ['', '_upper', '_leg_l', '_leg_r']) {
      const key = `body_${oid}${suffix}`;
      if (!scene.textures.exists(key)) {
        scene.load.image(key, `/assets/characters/${key}.png`);
      }
    }
  }
  for (let i = 1; i <= 4; i++) {
    const key = `npc_traveler_${i}`;
    if (!scene.textures.exists(key)) {
      scene.load.image(key, `/assets/characters/${key}.png`);
    }
  }
  if (!scene.textures.exists('prop_cablecar_red')) {
    scene.textures.addCanvas('prop_cablecar_red', drawCozyCableCarCanvas('red'));
  }
  if (!scene.textures.exists('prop_cablecar_gold')) {
    scene.textures.addCanvas('prop_cablecar_gold', drawCozyCableCarCanvas('gold'));
  }
  if (!scene.textures.exists('fx_star')) {
    scene.textures.addCanvas('fx_star', drawStarCanvas());
  }
  if (!scene.textures.exists('fx_dust')) {
    scene.textures.addCanvas('fx_dust', drawDustCanvas());
  }
  if (!scene.textures.exists('fx_mist')) {
    scene.textures.addCanvas('fx_mist', drawMistCanvas());
  }
  if (!scene.textures.exists('fx_confetti')) {
    scene.textures.addCanvas('fx_confetti', drawConfettiCanvas());
  }
}

export function ensureFallbackPropTextures(scene: Phaser.Scene, itemIds: string[]): void {
  for (const id of itemIds) {
    const key = `item_${id}`;
    if (!scene.textures.exists(key)) {
      scene.textures.addCanvas(key, drawItemToCanvas(id));
    }
  }
  if (!scene.textures.exists('prop_suitcase_closed')) {
    scene.textures.addCanvas('prop_suitcase_closed', drawSuitcaseClosedCanvas());
  }
  if (!scene.textures.exists('prop_suitcase_open')) {
    scene.textures.addCanvas('prop_suitcase_open', drawSuitcaseOpenCanvas());
  }
}

export function getItemThumbDataUrl(itemId: string): string {
  const knownUrl = `/assets/props/item_${itemId}.png`;
  if (thumbCache.has(itemId)) {
    return thumbCache.get(itemId)!;
  }
  thumbCache.set(itemId, knownUrl);
  return knownUrl;
}
