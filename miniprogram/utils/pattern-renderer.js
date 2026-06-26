/**
 * 宠物服装定制 — 图案渲染工具
 *
 * 从 custom.js 提取，支持三种图案模式：
 *   tile   — 平铺（用 createPattern 重复填充服装形状，alpha=0.55）
 *   single — 居中单个图案
 *   drag   — 自由拖拽多个图案
 *
 * 使用方式：
 *   const { drawPatterns } = require('../../utils/pattern-renderer');
 *   drawPatterns(ctx, cx, cy, canvas, config).then(() => {
 *     // 图案和文字都已绘制完成，可以继续
 *   });
 */

/**
 * 绘制图案覆盖层
 *
 * @param {CanvasRenderingContext2D} ctx      — Canvas 2D 上下文
 * @param {number}                   cx      — 服装中心 X
 * @param {number}                   cy      — 服装中心 Y
 * @param {Object}                   canvas  — Canvas 2D 节点（用于 createImage）
 * @param {Object}                   config  — 图案配置
 * @param {string}                   config.patternMode      — 'tile' | 'single' | 'drag'
 * @param {Object}                   config.selectedPattern  — { id, image, name }
 * @param {number}                   config.patternX         — single 模式 X 偏移
 * @param {number}                   config.patternY         — single 模式 Y 偏移
 * @param {number}                   config.patternSize      — single 模式尺寸
 * @param {Array}                    config.placedPatterns   — drag 模式已放置列表
 * @param {number}                   config.activePlacedIndex— drag 模式当前高亮索引
 *
 * @param {Function}                 drawClothing — (fillColor) => void  重绘服装形状的函数
 *                                                 用于 tile 模式（用 pattern 填充重绘）
 *
 * @returns {Promise<void>} 当所有图案图片加载（或失败）后 resolve
 */
function drawPatterns(ctx, cx, cy, canvas, config, drawClothing) {
  return new Promise((resolve) => {
    const mode = config.patternMode || 'tile';

    if (mode === 'drag') {
      // ===== 拖拽模式：逐个绘制 placedPatterns 中的所有图案 =====
      const placed = config.placedPatterns || [];
      if (placed.length === 0) {
        resolve();
        return;
      }
      let loaded = 0;
      placed.forEach((p, idx) => {
        const img = canvas.createImage();
        img.src = p.image;
        img.onload = () => {
          const ppX = cx + (p.x || 0);
          const ppY = cy - 20 + (p.y || 0);
          const sz = p.size || 55;
          // 高亮当前拖拽中的图案
          if (idx === config.activePlacedIndex) {
            ctx.save();
            ctx.strokeStyle = '#7A9E6B';
            ctx.lineWidth = 2;
            ctx.setLineDash([3, 3]);
            ctx.strokeRect(ppX - sz / 2 - 4, ppY - sz / 2 - 4, sz + 8, sz + 8);
            ctx.setLineDash([]);
            ctx.restore();
          }
          ctx.drawImage(img, ppX - sz / 2, ppY - sz / 2, sz, sz);
          loaded++;
          if (loaded === placed.length) resolve();
        };
        img.onerror = () => {
          loaded++;
          const ppX = cx + (p.x || 0);
          const ppY = cy - 20 + (p.y || 0);
          ctx.strokeStyle = '#aaa';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(ppX, ppY, 20, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#666';
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(p.name || '图案', ppX, ppY + 4);
          if (loaded === placed.length) resolve();
        };
      });
    } else if (config.selectedPattern && config.selectedPattern.id && config.selectedPattern.image) {
      // ===== tile / single 模式 =====
      const patternImg = canvas.createImage();
      patternImg.src = config.selectedPattern.image;
      patternImg.onload = () => {
        const pSize = config.patternSize || 60;
        const px = cx + (config.patternX || 0);
        const py = cy - 20 + (config.patternY || 0);

        if (mode === 'tile') {
          const tilePattern = ctx.createPattern(patternImg, 'repeat');
          ctx.globalAlpha = 0.55;
          drawClothing(tilePattern);
          ctx.globalAlpha = 1.0;
        } else {
          ctx.drawImage(patternImg, px - pSize / 2, py - pSize / 2, pSize, pSize);
        }
        resolve();
      };
      patternImg.onerror = () => {
        ctx.strokeStyle = '#aaa';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy - 20, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#666';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('图案', cx, cy - 15);
        resolve();
      };
    } else {
      // 无图案
      resolve();
    }
  });
}

module.exports = { drawPatterns };
