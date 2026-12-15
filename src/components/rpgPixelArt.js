// Pixel-art renderer for the Mini Digital World RPG stage (320x180 virtual resolution)

export const WORLD_WIDTH = 320;
export const WORLD_HEIGHT = 180;

export const FLOWER_SPOT = { x: 66, y: 138 };
export const NPC_SPOT = { x: 196, y: 100 };
export const PLAYER_START = { x: 136, y: 136 };

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawTree(ctx, cx, cy, crownR, isSakura = false) {
  // Trunk
  px(ctx, cx - 3, cy - 2, 6, 16, '#6b4432');
  px(ctx, cx - 1, cy - 2, 2, 16, '#875a42');
  // Crown layers
  const c1 = isSakura ? '#d97a9e' : '#4a853c';
  const c2 = isSakura ? '#f4a6c1' : '#65a852';
  const c3 = isSakura ? '#ffd4e3' : '#85c969';

  ctx.fillStyle = c1;
  ctx.beginPath();
  ctx.arc(cx, cy - 8, crownR, 0, Math.PI * 2);
  ctx.arc(cx - crownR * 0.6, cy - 4, crownR * 0.72, 0, Math.PI * 2);
  ctx.arc(cx + crownR * 0.6, cy - 4, crownR * 0.72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.arc(cx - 2, cy - 10, crownR * 0.82, 0, Math.PI * 2);
  ctx.arc(cx + crownR * 0.45, cy - 6, crownR * 0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = c3;
  ctx.beginPath();
  ctx.arc(cx - 3, cy - 12, crownR * 0.52, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlowerCluster(ctx, x, y, colors, frame) {
  const sway = (frame % 2 === 0) ? 0 : 1;
  colors.forEach((color, idx) => {
    const fx = x + (idx % 4) * 5 + (idx > 3 ? 2 : 0);
    const fy = y + Math.floor(idx / 4) * 4;
    px(ctx, fx + 1, fy + 2, 1, 3, '#3c7a36');
    px(ctx, fx + sway, fy, 3, 3, color);
    px(ctx, fx + 1 + sway, fy + 1, 1, 1, '#fff6b3');
  });
}

function drawLamp(ctx, x, y, frame) {
  px(ctx, x, y - 16, 2, 18, '#2d3138');
  px(ctx, x - 1, y + 1, 4, 2, '#1f2228');
  px(ctx, x - 1, y - 20, 4, 4, '#ffe794');
  px(ctx, x - 2, y - 21, 6, 1, '#2d3138');
  if (frame % 2 === 0) {
    px(ctx, x - 2, y - 20, 1, 3, '#fff6c455');
    px(ctx, x + 3, y - 20, 1, 3, '#fff6c455');
  }
}

function drawBench(ctx, x, y) {
  px(ctx, x, y, 18, 2, '#6b422b');
  px(ctx, x, y + 3, 18, 3, '#8a5739');
  px(ctx, x + 1, y + 6, 2, 3, '#2b2d33');
  px(ctx, x + 15, y + 6, 2, 3, '#2b2d33');
}

export function drawGardenBackground(ctx, frame, questStep) {
  // 1. Sky
  px(ctx, 0, 0, WORLD_WIDTH, 22, '#9bd0eb');
  px(ctx, 0, 22, WORLD_WIDTH, 18, '#bfe3f2');
  px(ctx, 0, 40, WORLD_WIDTH, 20, '#f9eec7');

  // Sunbeams & clouds
  px(ctx, 26, 8, 24, 6, '#ffffffcc');
  px(ctx, 32, 5, 14, 4, '#ffffffdd');
  px(ctx, 138, 12, 28, 6, '#ffffffcc');
  px(ctx, 144, 8, 16, 5, '#ffffffdd');

  // 2. Distant rolling hills & castle
  ctx.fillStyle = '#a7cf88';
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.quadraticCurveTo(80, 38, 175, 56);
  ctx.quadraticCurveTo(250, 40, 320, 58);
  ctx.lineTo(320, 72);
  ctx.lineTo(0, 72);
  ctx.fill();

  // Distant castle on hill
  px(ctx, 88, 28, 16, 14, '#e6dcc5');
  px(ctx, 84, 32, 6, 10, '#ded2b8');
  px(ctx, 102, 30, 7, 12, '#ded2b8');
  px(ctx, 93, 22, 6, 8, '#ebe2ce');
  // Castle roofs
  px(ctx, 92, 18, 8, 4, '#d16d5e');
  px(ctx, 94, 15, 4, 3, '#d16d5e');
  px(ctx, 83, 29, 8, 3, '#d16d5e');
  px(ctx, 101, 27, 9, 3, '#d16d5e');

  // Distant sakura & green trees
  drawTree(ctx, 34, 48, 14, true);
  drawTree(ctx, 64, 52, 11, false);
  drawTree(ctx, 204, 42, 18, true);
  drawTree(ctx, 248, 52, 12, true);

  // 3. Garden grass base
  px(ctx, 0, 58, WORLD_WIDTH, 122, '#78b559');
  px(ctx, 0, 62, WORLD_WIDTH, 24, '#87c266');

  // Grass texture tufts
  for (let gx = 10; gx < WORLD_WIDTH; gx += 26) {
    px(ctx, gx, 70 + (gx % 5), 3, 1, '#5e9642');
    px(ctx, gx + 12, 112 + (gx % 7), 3, 1, '#5e9642');
  }

  // 4. Stream & wooden bridge on the right
  ctx.fillStyle = '#5da9d6';
  ctx.beginPath();
  ctx.moveTo(212, 68);
  ctx.lineTo(246, 68);
  ctx.lineTo(320, 108);
  ctx.lineTo(320, 124);
  ctx.lineTo(222, 78);
  ctx.closePath();
  ctx.fill();
  // Water shimmer
  const shimmerOffset = (frame % 3) * 3;
  px(ctx, 224 + shimmerOffset, 74, 6, 1, '#c2ebff');
  px(ctx, 266 + shimmerOffset, 96, 8, 1, '#c2ebff');
  px(ctx, 292 - shimmerOffset, 110, 7, 1, '#c2ebff');

  // Wooden bridge
  px(ctx, 220, 78, 34, 14, '#9c6842');
  px(ctx, 222, 80, 30, 10, '#b87f52');
  px(ctx, 220, 75, 34, 3, '#73482b');
  px(ctx, 224, 75, 2, 16, '#73482b');
  px(ctx, 236, 75, 2, 16, '#73482b');
  px(ctx, 248, 75, 2, 16, '#73482b');

  // Signpost near bridge
  px(ctx, 244, 60, 2, 14, '#6b422b');
  px(ctx, 238, 61, 12, 3, '#b87f52');
  px(ctx, 242, 65, 11, 3, '#b87f52');

  // 5. Cobblestone plaza & winding paths
  // Plaza ellipse
  ctx.fillStyle = '#cfc2a9';
  ctx.beginPath();
  ctx.ellipse(115, 96, 46, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9c8f78';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Main cobblestone foreground path
  px(ctx, 0, 128, WORLD_WIDTH, 22, '#cfc2a9');
  px(ctx, 0, 128, WORLD_WIDTH, 2, '#9c8f78');
  px(ctx, 0, 148, WORLD_WIDTH, 2, '#9c8f78');
  for (let sx = 6; sx < WORLD_WIDTH; sx += 14) {
    px(ctx, sx, 133, 8, 4, '#ded3bc');
    px(ctx, sx + 5, 140, 9, 4, '#bfb197');
  }

  // Stepping stones from plaza to path & bridge
  [
    [104, 118], [116, 122], [108, 126],
    [164, 98], [178, 96], [192, 94], [208, 90],
  ].forEach(([sx, sy]) => {
    px(ctx, sx, sy, 9, 4, '#ded3bc');
    px(ctx, sx + 1, sy + 4, 7, 1, '#9c8f78');
  });

  // 6. Hedges
  px(ctx, 18, 86, 36, 12, '#437837');
  px(ctx, 18, 84, 36, 4, '#5a994a');
  px(ctx, 148, 84, 34, 12, '#437837');
  px(ctx, 148, 82, 34, 4, '#5a994a');

  // 7. Stone arch (left) & Rose trellis arch (right-center)
  // Stone arch
  px(ctx, 52, 56, 6, 28, '#b5ac9a');
  px(ctx, 74, 56, 6, 28, '#b5ac9a');
  px(ctx, 52, 50, 28, 7, '#c9c0ae');
  px(ctx, 56, 54, 20, 4, '#87c266');
  px(ctx, 53, 52, 4, 10, '#5a994a');

  // Rose trellis arch (near NPC)
  px(ctx, 158, 56, 4, 28, '#6e472f');
  px(ctx, 182, 56, 4, 28, '#6e472f');
  px(ctx, 158, 50, 28, 7, '#6e472f');
  drawFlowerCluster(ctx, 158, 48, ['#e85d75', '#f497aa', '#e85d75', '#ffd166'], frame);

  // 8. Central Water Fountain
  // Base pool
  ctx.fillStyle = '#b5ac9a';
  ctx.beginPath();
  ctx.ellipse(115, 96, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6ec2e8';
  ctx.beginPath();
  ctx.ellipse(115, 95, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pedestal & tiers
  px(ctx, 112, 76, 6, 18, '#cfc7b6');
  px(ctx, 106, 82, 18, 3, '#ded7c8');
  px(ctx, 109, 73, 12, 3, '#ded7c8');
  // Animated water spray
  const sprayY = frame % 2 === 0 ? 66 : 68;
  px(ctx, 114, sprayY, 2, 7, '#d9f4ff');
  px(ctx, 110, sprayY + 4, 2, 6, '#a6e1fa');
  px(ctx, 118, sprayY + 4, 2, 6, '#a6e1fa');
  px(ctx, 107, 85, 2, 9, '#a6e1fa');
  px(ctx, 121, 85, 2, 9, '#a6e1fa');

  // 9. Benches, Streetlamps & Wooden Flower Cart
  drawBench(ctx, 28, 78);
  drawBench(ctx, 134, 74);
  drawLamp(ctx, 20, 88, frame);
  drawLamp(ctx, 136, 68, frame);

  // Wooden flower cart (bottom-left)
  px(ctx, 36, 114, 18, 8, '#96613d');
  px(ctx, 34, 116, 4, 2, '#6b422b');
  px(ctx, 38, 120, 6, 6, '#593620');
  px(ctx, 48, 120, 6, 6, '#593620');
  drawFlowerCluster(ctx, 37, 109, ['#e63946', '#ffbe0b', '#9b5de5', '#f15bb5'], frame);

  // 10. Foreground Flowerbeds (Special flowerbed on bottom-left!)
  // Left special flowerbed (Misi 1)
  px(ctx, 8, 152, 86, 28, '#4f8a3c');
  drawFlowerCluster(ctx, 14, 154, ['#e63946', '#f472b6', '#facc15', '#fb7185', '#f43f5e', '#fde047', '#f472b6', '#e63946'], frame);
  drawFlowerCluster(ctx, 50, 156, ['#facc15', '#fb7185', '#e63946', '#fde047', '#f472b6', '#fb7185', '#facc15', '#e63946'], frame);

  // Highlight sparkle on special flowerbed during quest 1
  if (questStep === 1) {
    const pulse = frame % 2 === 0;
    px(ctx, 64, 146, 5, 5, pulse ? '#fff59d' : '#ffd54f');
    px(ctx, 66, 144, 1, 9, '#ffffffcc');
    px(ctx, 62, 148, 9, 1, '#ffffffcc');
  }

  // Right flowerbed (lavender, daisies, hydrangeas)
  px(ctx, 198, 152, 122, 28, '#4f8a3c');
  drawFlowerCluster(ctx, 206, 156, ['#a78bfa', '#c084fc', '#fde047', '#ffffff', '#818cf8', '#a78bfa', '#ffffff', '#facc15'], frame);
  drawFlowerCluster(ctx, 260, 154, ['#60a5fa', '#93c5fd', '#818cf8', '#a78bfa', '#60a5fa', '#c084fc', '#93c5fd', '#60a5fa'], frame);

  // 11. Right-side wisteria pergola & framing tree canopies
  px(ctx, 276, 44, 44, 6, '#6e472f');
  px(ctx, 278, 50, 4, 70, '#6e472f');
  px(ctx, 310, 50, 4, 70, '#6e472f');
  // Wisteria hanging flowers
  for (let wx = 280; wx < 316; wx += 7) {
    px(ctx, wx, 50, 4, 14 + (wx % 5), '#b589d6');
    px(ctx, wx + 1, 52, 2, 10 + (wx % 4), '#d8b4f8');
  }
  // Framing tree leaves top-left & top-right
  px(ctx, 0, 0, 32, 16, '#3d7032');
  px(ctx, 0, 16, 16, 14, '#4f8a3c');
  px(ctx, 288, 0, 32, 18, '#3d7032');
}

export function drawBouquet(ctx, x, y) {
  px(ctx, x, y + 3, 4, 4, '#e6cba8'); // paper wrap
  px(ctx, x + 1, y + 6, 2, 2, '#d4a373');
  px(ctx, x - 1, y, 2, 2, '#f43f5e');
  px(ctx, x + 1, y - 1, 2, 2, '#facc15');
  px(ctx, x + 3, y, 2, 2, '#f472b6');
  px(ctx, x + 1, y + 1, 2, 2, '#a78bfa');
}

export function drawMaleCharacter(ctx, x, y, { facing = 'down', walkFrame = 0, hasBouquet = false } = {}) {
  const ox = Math.round(x - 7);
  const oy = Math.round(y - 24);
  const step = walkFrame % 2;

  // Shadow
  px(ctx, ox + 2, oy + 23, 10, 3, '#00000044');

  // Shoes & Jeans (178cm - taller legs)
  if (step === 0) {
    px(ctx, ox + 4, oy + 17, 3, 6, '#3d6491');
    px(ctx, ox + 8, oy + 17, 3, 6, '#3d6491');
    px(ctx, ox + 4, oy + 22, 3, 2, '#18181d');
    px(ctx, ox + 8, oy + 22, 3, 2, '#18181d');
  } else {
    px(ctx, ox + 3, oy + 17, 3, 5, '#3d6491');
    px(ctx, ox + 9, oy + 16, 3, 6, '#3d6491');
    px(ctx, ox + 3, oy + 21, 3, 2, '#18181d');
    px(ctx, ox + 9, oy + 21, 3, 2, '#18181d');
  }

  // Belt
  px(ctx, ox + 4, oy + 16, 7, 1, '#18181d');
  px(ctx, ox + 7, oy + 16, 1, 1, '#b8b8c4');

  // Black button-down shirt
  px(ctx, ox + 3, oy + 9, 9, 7, '#26262e');
  px(ctx, ox + 6, oy + 9, 3, 7, '#32323d'); // placket
  // Arms
  px(ctx, ox + 1, oy + 9 + (step === 1 ? 1 : 0), 2, 6, '#26262e');
  px(ctx, ox + 12, oy + 9 + (step === 0 ? 1 : 0), 2, 6, '#26262e');
  px(ctx, ox + 1, oy + 15 + (step === 1 ? 1 : 0), 2, 2, '#f5cba7');
  px(ctx, ox + 12, oy + 15 + (step === 0 ? 1 : 0), 2, 2, '#f5cba7');

  // Head
  px(ctx, ox + 3, oy + 2, 9, 7, '#f5cba7');
  // Hair
  px(ctx, ox + 3, oy, 9, 3, '#1f1d24');
  px(ctx, ox + 2, oy + 1, 2, 4, '#1f1d24');
  px(ctx, ox + 11, oy + 1, 2, 4, '#1f1d24');
  px(ctx, ox + 5, oy + 1, 3, 1, '#3a3645');

  // Eyes (unless facing up)
  if (facing !== 'up') {
    const eyeOffset = facing === 'left' ? -1 : facing === 'right' ? 1 : 0;
    px(ctx, ox + 5 + eyeOffset, oy + 5, 1, 2, '#1f1d24');
    px(ctx, ox + 9 + eyeOffset, oy + 5, 1, 2, '#1f1d24');
  }

  // Bouquet if collected
  if (hasBouquet) {
    const bx = facing === 'left' ? ox - 2 : ox + 11;
    drawBouquet(ctx, bx, oy + 10);
  }
}

export function drawFemaleCharacter(ctx, x, y, { frame = 0, hasBouquet = false } = {}) {
  const ox = Math.round(x - 7);
  const oy = Math.round(y - 21); // 160cm - slightly shorter than male!
  const bob = frame % 4 === 0 ? 1 : 0;

  // Shadow
  px(ctx, ox + 2, oy + 20, 10, 3, '#00000044');

  // Long black hair back
  px(ctx, ox + 2, oy + 2 + bob, 10, 12, '#1a1820');

  // Loafers & legs
  px(ctx, ox + 5, oy + 18, 2, 2, '#f0c4a0');
  px(ctx, ox + 8, oy + 18, 2, 2, '#f0c4a0');
  px(ctx, ox + 4, oy + 19, 3, 2, '#18181d');
  px(ctx, ox + 8, oy + 19, 3, 2, '#18181d');

  // Long black skirt
  px(ctx, ox + 4, oy + 13 + bob, 7, 6, '#222128');

  // Navy blazer + white inner shirt + gold/black Sidang Skripsi sash
  px(ctx, ox + 3, oy + 8 + bob, 9, 6, '#24426b');
  px(ctx, ox + 6, oy + 8 + bob, 3, 5, '#f4f4f8');
  // Sash diagonal
  px(ctx, ox + 4, oy + 8 + bob, 2, 2, '#f2c14e');
  px(ctx, ox + 6, oy + 10 + bob, 2, 2, '#f2c14e');
  px(ctx, ox + 8, oy + 12 + bob, 2, 2, '#f2c14e');

  // Arms
  px(ctx, ox + 2, oy + 9 + bob, 2, 4, '#24426b');
  px(ctx, ox + 11, oy + 9 + bob, 2, 4, '#24426b');

  // Head
  px(ctx, ox + 4, oy + 2 + bob, 7, 6, '#f8d3b4');
  // Hair top & bangs
  px(ctx, ox + 3, oy + bob, 9, 3, '#1a1820');
  px(ctx, ox + 3, oy + 2 + bob, 1, 7, '#1a1820');
  px(ctx, ox + 11, oy + 2 + bob, 1, 7, '#1a1820');
  // Eyes & blush
  px(ctx, ox + 5, oy + 5 + bob, 1, 1, '#1a1820');
  px(ctx, ox + 9, oy + 5 + bob, 1, 1, '#1a1820');
  px(ctx, ox + 4, oy + 6 + bob, 1, 1, '#f497aa');
  px(ctx, ox + 10, oy + 6 + bob, 1, 1, '#f497aa');

  if (hasBouquet) {
    drawBouquet(ctx, ox + 1, oy + 9 + bob);
  } else {
    // Thesis folder
    px(ctx, ox + 1, oy + 10 + bob, 3, 4, '#7d7873');
  }
}

export function drawQuestMarker(ctx, x, y, frame, label) {
  const bob = frame % 2 === 0 ? 0 : -2;
  const mx = Math.round(x);
  const my = Math.round(y + bob);

  // [!] box
  px(ctx, mx - 8, my - 12, 16, 10, '#1e1633dd');
  ctx.strokeStyle = '#ffe7a1';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx - 8, my - 12, 16, 10);

  ctx.fillStyle = '#ffe7a1';
  ctx.font = 'bold 7px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('[!]', mx, my - 4);

  if (label) {
    ctx.fillStyle = '#1e1633cc';
    ctx.fillRect(mx - 28, my - 23, 56, 9);
    ctx.fillStyle = '#fff5dc';
    ctx.font = 'bold 6px monospace';
    ctx.fillText(label, mx, my - 16);
  }
}

export function drawFloatingEffects(ctx, petals, hearts) {
  petals.forEach((p) => {
    px(ctx, p.x, p.y, 2, 2, '#ffb7d5');
  });
  hearts.forEach((h) => {
    const hx = Math.round(h.x);
    const hy = Math.round(h.y);
    px(ctx, hx, hy, 2, 2, '#ff6b9d');
    px(ctx, hx + 3, hy, 2, 2, '#ff6b9d');
    px(ctx, hx + 1, hy + 1, 3, 2, '#ff6b9d');
    px(ctx, hx + 2, hy + 3, 1, 1, '#ff6b9d');
  });
}
