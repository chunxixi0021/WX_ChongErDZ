/**
 * 宠物服装定制 — 六种款式 Canvas 2D 形状绘制函数
 *
 * 每个函数使用 Bezier 曲线在 Canvas 上绘制服装轮廓。
 * 坐标系以 (cx, cy) 为中心，服装本体包围盒为 bw × bh。
 *
 * 函数签名: (ctx, cx, cy, bw, bh, color)
 *   ctx   — Canvas 2D 渲染上下文
 *   cx,cy — 服装中心点坐标
 *   bw,bh — 服装包围盒宽高（默认 140×160）
 *   color — 填充色（CSS 颜色字符串 或 CanvasPattern）
 *
 * 使用方式：
 *   const { getClothingDrawer } = require('../../utils/clothing-shapes');
 *   const drawFn = getClothingDrawer(styleId, styleName);
 *   drawFn(ctx, cx, cy, 140, 160, '#FF4444');
 */

// ===== T恤 — 短袖圆领 =====
function drawTshirt(ctx, cx, cy, bw, bh, color) {
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2, cy - bh / 2 + 30);
  ctx.lineTo(cx - bw / 2 - 30, cy - bh / 2 + 60);
  ctx.lineTo(cx - bw / 2 - 50, cy - bh / 2 + 40);
  ctx.lineTo(cx - bw / 2 - 20, cy - bh / 2);
  ctx.lineTo(cx + bw / 2 + 20, cy - bh / 2);
  ctx.lineTo(cx + bw / 2 + 50, cy - bh / 2 + 40);
  ctx.lineTo(cx + bw / 2 + 30, cy - bh / 2 + 60);
  ctx.lineTo(cx + bw / 2, cy - bh / 2 + 30);
  ctx.lineTo(cx + bw / 2, cy + bh / 2);
  ctx.lineTo(cx - bw / 2, cy + bh / 2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ddd';
  ctx.stroke();
  // 圆领
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy - bh / 2 + 30);
  ctx.quadraticCurveTo(cx, cy - bh / 2 + 50, cx + 30, cy - bh / 2 + 30);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ===== 卫衣 — 宽松连帽、落肩长袖、袋鼠口袋 =====
function drawHoodie(ctx, cx, cy, bw, bh, color) {
  const hbw = bw + 30; // 卫衣更宽
  const offY = 30;     // 整体下移
  const top = cy - bh / 2 + offY;
  const bot = cy + bh / 2 + offY;
  // === 衣身 ===
  ctx.beginPath();
  ctx.moveTo(cx - hbw / 2, top + 15);                 // 左肩
  ctx.lineTo(cx - hbw / 2 - 25, top + 50);            // 左袖外侧
  ctx.lineTo(cx - hbw / 2 - 55, top + 30);            // 左袖口上
  ctx.lineTo(cx - hbw / 2 - 50, top + 55);            // 左袖口下
  ctx.lineTo(cx - hbw / 2 - 20, top + 60);            // 左腋下
  ctx.lineTo(cx - hbw / 2 + 10, top + 28);            // 回肩内侧
  // 帽子拱形
  ctx.quadraticCurveTo(cx - hbw / 2 - 10, top - 40, cx - 15, top - 30);
  ctx.quadraticCurveTo(cx, top - 38, cx + 15, top - 30);
  ctx.quadraticCurveTo(cx + hbw / 2 + 10, top - 40, cx + hbw / 2 - 10, top + 28);
  // 右袖
  ctx.lineTo(cx + hbw / 2 + 20, top + 60);
  ctx.lineTo(cx + hbw / 2 + 50, top + 55);
  ctx.lineTo(cx + hbw / 2 + 55, top + 30);
  ctx.lineTo(cx + hbw / 2 + 25, top + 50);
  ctx.lineTo(cx + hbw / 2, top + 15);
  // 右身
  ctx.lineTo(cx + hbw / 2, bot);
  ctx.lineTo(cx - hbw / 2, bot);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ddd';
  ctx.lineJoin = 'round';
  ctx.stroke();
  // === 帽子外层轮廓 ===
  ctx.beginPath();
  ctx.moveTo(cx - hbw / 2 + 10, top + 13);
  ctx.quadraticCurveTo(cx - 20, top - 35, cx, top - 32);
  ctx.quadraticCurveTo(cx + 20, top - 35, cx + hbw / 2 - 10, top + 13);
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 2;
  ctx.stroke();
  // === 帽兜内部 ===
  ctx.beginPath();
  ctx.moveTo(cx - hbw / 2 + 10, top + 13);
  ctx.quadraticCurveTo(cx, top + 5, cx + hbw / 2 - 10, top + 13);
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 2;
  ctx.stroke();
  // === 袋鼠口袋 ===
  ctx.beginPath();
  ctx.moveTo(cx - 35, cy - 15 + offY);
  ctx.quadraticCurveTo(cx - 35, cy + 25 + offY, cx, cy + 28 + offY);
  ctx.quadraticCurveTo(cx + 35, cy + 25 + offY, cx + 35, cy - 15 + offY);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // === 帽绳 ===
  ctx.beginPath();
  ctx.moveTo(cx - 5, top + 12);
  ctx.lineTo(cx - 5, top + 28);
  ctx.moveTo(cx + 5, top + 12);
  ctx.lineTo(cx + 5, top + 30);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // 绳头结
  ctx.beginPath();
  ctx.arc(cx - 5, top + 31, 3, 0, Math.PI * 2);
  ctx.arc(cx + 5, top + 33, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#bbb';
  ctx.fill();
}

// ===== 公主裙 — 收腰、A字裙摆 =====
function drawDress(ctx, cx, cy, bw, bh, color) {
  // 上身（修身）
  const waistY = cy - bh / 2 + 100;
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2 + 10, cy - bh / 2 + 30);
  ctx.lineTo(cx - bw / 2 - 15, cy - bh / 2 + 55);
  ctx.lineTo(cx - bw / 2 - 30, cy - bh / 2 + 35);
  ctx.lineTo(cx - bw / 2 - 10, cy - bh / 2);
  ctx.lineTo(cx + bw / 2 + 10, cy - bh / 2);
  ctx.lineTo(cx + bw / 2 + 30, cy - bh / 2 + 35);
  ctx.lineTo(cx + bw / 2 + 15, cy - bh / 2 + 55);
  ctx.lineTo(cx + bw / 2 - 10, cy - bh / 2 + 30);
  // 收腰
  ctx.lineTo(cx + bw / 2 - 25, waistY);
  // 裙摆展开
  ctx.quadraticCurveTo(cx + bw / 2 + 30, cy + bh / 2 - 10, cx + bw / 2 + 20, cy + bh / 2 + 20);
  ctx.lineTo(cx - bw / 2 - 20, cy + bh / 2 + 20);
  ctx.quadraticCurveTo(cx - bw / 2 - 30, cy + bh / 2 - 10, cx - bw / 2 + 25, waistY);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ddd';
  ctx.stroke();
  // 腰带
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2 + 25, waistY);
  ctx.lineTo(cx + bw / 2 - 25, waistY);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 3;
  ctx.stroke();
  // 领口（方领）
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy - bh / 2 + 30);
  ctx.lineTo(cx - 20, cy - bh / 2 + 42);
  ctx.lineTo(cx + 20, cy - bh / 2 + 42);
  ctx.lineTo(cx + 20, cy - bh / 2 + 30);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// ===== 加厚外套 — 长袖、翻领、双排扣 =====
function drawCoat(ctx, cx, cy, bw, bh, color) {
  const cbw = bw + 30; // 外套更宽
  const cbh = bh + 25; // 外套更长
  // === 衣身 + 长袖 ===
  ctx.beginPath();
  ctx.moveTo(cx - cbw / 2 + 12, cy - cbh / 2 + 30);     // 左肩
  // 左长袖
  ctx.lineTo(cx - cbw / 2 - 25, cy - cbh / 2 + 55);      // 袖子上沿
  ctx.lineTo(cx - cbw / 2 - 55, cy - cbh / 2 + 35);      // 袖口上
  ctx.lineTo(cx - cbw / 2 - 50, cy - cbh / 2 + 80);      // 袖口外下
  ctx.lineTo(cx - cbw / 2 - 20, cy - cbh / 2 + 75);      // 腋下
  ctx.lineTo(cx - cbw / 2 + 5, cy - cbh / 2 + 28);       // 回肩内侧
  // 领口（V领）
  ctx.lineTo(cx, cy - cbh / 2 + 55);
  ctx.lineTo(cx + cbw / 2 - 5, cy - cbh / 2 + 28);
  // 右长袖
  ctx.lineTo(cx + cbw / 2 + 20, cy - cbh / 2 + 75);
  ctx.lineTo(cx + cbw / 2 + 50, cy - cbh / 2 + 80);
  ctx.lineTo(cx + cbw / 2 + 55, cy - cbh / 2 + 35);
  ctx.lineTo(cx + cbw / 2 + 25, cy - cbh / 2 + 55);
  ctx.lineTo(cx + cbw / 2 - 12, cy - cbh / 2 + 30);
  // 右身
  ctx.lineTo(cx + cbw / 2, cy + cbh / 2);
  ctx.lineTo(cx - cbw / 2, cy + cbh / 2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ddd';
  ctx.lineJoin = 'round';
  ctx.stroke();
  // === 翻领 ===
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy - cbh / 2 + 30);
  ctx.lineTo(cx - 2, cy - cbh / 2 + 50);
  ctx.lineTo(cx + 30, cy - cbh / 2 + 30);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // 领子外翻
  ctx.beginPath();
  ctx.moveTo(cx - 30, cy - cbh / 2 + 30);
  ctx.lineTo(cx - 18, cy - cbh / 2 + 18);
  ctx.moveTo(cx + 30, cy - cbh / 2 + 30);
  ctx.lineTo(cx + 18, cy - cbh / 2 + 18);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 2;
  ctx.stroke();
  // === 双排扣 ===
  for (let i = 0; i < 3; i++) {
    const by = cy - cbh / 2 + 70 + i * 38;
    ctx.beginPath();
    ctx.arc(cx - 14, by, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#bbb';
    ctx.fill();
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 14, by, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#bbb';
    ctx.fill();
    ctx.stroke();
  }
  // === 下摆横线 ===
  ctx.beginPath();
  ctx.moveTo(cx - cbw / 2 + 5, cy + cbh / 2 - 18);
  ctx.lineTo(cx + cbw / 2 - 5, cy + cbh / 2 - 18);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// ===== 小披肩 — 短披风、系带领口、弧形下摆 =====
function drawCape(ctx, cx, cy, bw, bh, color) {
  const capeW = bw + 50;  // 披肩更宽（披在肩上）
  const capeH = bh - 20;   // 较短，只到胸背位置
  const top = cy - bh / 2 + 15;
  const bot = cy + bh / 2 - 35;
  // === 披肩主体 ===
  ctx.beginPath();
  // 左肩开始
  ctx.moveTo(cx - capeW / 2 + 20, top + 10);
  // 左肩外扩（披肩搭在肩上向外展开）
  ctx.quadraticCurveTo(cx - capeW / 2 - 15, top + 5, cx - capeW / 2 - 30, top + 35);
  // 左侧下摆弧线
  ctx.lineTo(cx - capeW / 2 - 25, bot + 5);
  ctx.quadraticCurveTo(cx - capeW / 2, bot + 15, cx - capeW / 2 + 15, bot);
  // 左前襟斜向领口
  ctx.lineTo(cx - 5, top + 35);
  // 领口 V 形
  ctx.lineTo(cx, top + 20);
  ctx.lineTo(cx + 5, top + 35);
  // 右前襟斜向下摆
  ctx.lineTo(cx + capeW / 2 - 15, bot);
  ctx.quadraticCurveTo(cx + capeW / 2, bot + 15, cx + capeW / 2 + 25, bot + 5);
  // 右侧下摆弧线
  ctx.lineTo(cx + capeW / 2 + 30, top + 35);
  ctx.quadraticCurveTo(cx + capeW / 2 + 15, top + 5, cx + capeW / 2 - 20, top + 10);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ddd';
  ctx.lineJoin = 'round';
  ctx.stroke();
  // === 领口装饰边 ===
  ctx.beginPath();
  ctx.moveTo(cx - 5, top + 35);
  ctx.lineTo(cx, top + 20);
  ctx.lineTo(cx + 5, top + 35);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // === 领口系带/蝴蝶结 ===
  ctx.beginPath();
  ctx.arc(cx, top + 38, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#bbb';
  ctx.fill();
  ctx.strokeStyle = '#999';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // 系带两端
  ctx.beginPath();
  ctx.moveTo(cx - 5, top + 38);
  ctx.quadraticCurveTo(cx - 15, top + 25, cx - 18, top + 18);
  ctx.moveTo(cx + 5, top + 38);
  ctx.quadraticCurveTo(cx + 15, top + 25, cx + 18, top + 18);
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 2;
  ctx.stroke();
  // === 下摆波浪边 ===
  ctx.beginPath();
  ctx.moveTo(cx - capeW / 2 + 15, bot);
  ctx.quadraticCurveTo(cx - capeW / 2 + 40, bot + 8, cx - 60, bot + 3);
  ctx.quadraticCurveTo(cx - 30, bot + 6, cx, bot + 10);
  ctx.quadraticCurveTo(cx + 30, bot + 6, cx + 60, bot + 3);
  ctx.quadraticCurveTo(cx + capeW / 2 - 40, bot + 8, cx + capeW / 2 - 15, bot);
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // === 披肩褶皱纹理 ===
  ctx.beginPath();
  ctx.moveTo(cx - 25, top + 15);
  ctx.quadraticCurveTo(cx - 30, cy - 5, cx - 22, bot - 5);
  ctx.moveTo(cx + 25, top + 15);
  ctx.quadraticCurveTo(cx + 30, cy - 5, cx + 22, bot - 5);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// ===== 背带裤 — 工装裤型、围兜、背带 =====
function drawOveralls(ctx, cx, cy, bw, bh, color) {
  const bibTop = cy - bh / 2 + 25;
  const bibBottom = cy - bh / 2 + 75;
  const legTop = cy - bh / 2 + 85;
  // 裤腿
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2, legTop);
  ctx.lineTo(cx - bw / 2 - 10, cy + bh / 2 + 10);
  ctx.lineTo(cx + bw / 2 + 10, cy + bh / 2 + 10);
  ctx.lineTo(cx + bw / 2, legTop);
  // 腿缝
  ctx.lineTo(cx + 5, legTop);
  ctx.lineTo(cx + 5, cy + bh / 2 - 10);
  ctx.lineTo(cx - 5, cy + bh / 2 - 10);
  ctx.lineTo(cx - 5, legTop);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ddd';
  ctx.stroke();
  // 围兜
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2 + 10, bibBottom);
  ctx.lineTo(cx - bw / 2 + 10, bibTop);
  ctx.lineTo(cx + bw / 2 - 10, bibTop);
  ctx.lineTo(cx + bw / 2 - 10, bibBottom);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#ddd';
  ctx.lineWidth = 2;
  ctx.stroke();
  // 背带
  ctx.beginPath();
  ctx.moveTo(cx - bw / 2 + 30, bibTop);
  ctx.lineTo(cx - bw / 2 + 15, cy - bh / 2 + 15);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + bw / 2 - 30, bibTop);
  ctx.lineTo(cx + bw / 2 - 15, cy - bh / 2 + 15);
  ctx.stroke();
  // 围兜口袋
  ctx.beginPath();
  ctx.moveTo(cx - 20, bibTop + 18);
  ctx.lineTo(cx - 20, bibBottom - 8);
  ctx.lineTo(cx + 20, bibBottom - 8);
  ctx.lineTo(cx + 20, bibTop + 18);
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // 纽扣
  ctx.beginPath();
  ctx.arc(cx - bw / 2 + 22, bibTop + 8, 4, 0, Math.PI * 2);
  ctx.arc(cx + bw / 2 - 22, bibTop + 8, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#bbb';
  ctx.fill();
  ctx.strokeStyle = '#999';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * 根据款式 ID 和名称返回对应的绘制函数
 *
 * @param {number} styleId  — 款式 ID
 * @param {string} styleName — 款式名称（中文关键词匹配）
 * @returns {Function} (ctx, cx, cy, bw, bh, color) => void
 *
 * 匹配优先级：名称关键词 > ID 回退 > 默认 T 恤
 */
function getClothingDrawer(styleId, styleName) {
  if (styleName && styleName.includes('披肩')) {
    return drawCape;
  }
  if (styleName && styleName.includes('卫衣')) {
    return drawHoodie;
  }
  if (styleName && styleName.includes('裙')) {
    return drawDress;
  }
  if (styleName && styleName.includes('外套')) {
    return drawCoat;
  }
  if (styleName && styleName.includes('背带裤')) {
    return drawOveralls;
  }
  // ID 回退
  if (styleId === 1) return drawHoodie;
  if (styleId === 3) return drawDress;
  if (styleId === 4) return drawCoat;
  if (styleId === 5) return drawOveralls;
  if (styleId === 7) return drawCape;
  // 默认
  return drawTshirt;
}

module.exports = {
  drawTshirt,
  drawHoodie,
  drawDress,
  drawCoat,
  drawCape,
  drawOveralls,
  getClothingDrawer
};
