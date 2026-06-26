/**
 * AR 试穿体验页 — 2D 照片叠加模式
 *
 * 将定制服装叠加到宠物照片上，支持：
 *   单指拖动定位、双指缩放旋转、Slider 精确调整
 *   应用到定制流程 / 导出图片到相册
 */

const { get } = require('../../utils/request');
const { getClothingDrawer } = require('../../utils/clothing-shapes');
const { drawPatterns } = require('../../utils/pattern-renderer');

Page({
  data: {
    // 宠物照片
    petPhotoPath: '',      // wx.chooseImage 临时路径 或 宠物头像 URL
    photoWidth: 0,
    photoHeight: 0,

    // 服装配置（来自页面参数 / globalData）
    selectedStyle: {},
    selectedFabric: {},
    selectedPattern: {},
    customText: '',
    textColor: '#000000',
    textX: 0,
    textY: 50,

    // 图案配置
    patternMode: 'tile',
    patternX: 0,
    patternY: 0,
    patternSize: 60,
    placedPatterns: [],
    activePlacedIndex: -1,

    // 变换参数
    clothingX: 0,
    clothingY: 0,
    clothingScale: 1.0,
    clothingRotation: 0,
    clothingOpacity: 0.85
  },

  // ===== 生命周期 =====
  onLoad(options) {
    // 解析页面参数
    const styleId = options.styleId ? parseInt(options.styleId) : 0;
    const fabricId = options.fabricId ? parseInt(options.fabricId) : 0;
    const patternId = options.patternId ? parseInt(options.patternId) : 0;
    const customText = decodeURIComponent(options.text || '');
    const textColor = options.textColor || '#000000';
    const petId = options.petId ? parseInt(options.petId) : 0;

    // 预填文字
    if (customText) {
      this.setData({ customText, textColor });
    }

    // 加载完整数据
    this._loadConfig(styleId, fabricId, patternId);

    // 如果有 petId，加载宠物头像
    if (petId) {
      // 优先使用传递过来的头像
      const app = getApp();
      if (app.globalData.tryOnPetAvatar) {
        this.setData({ petPhotoPath: app.globalData.tryOnPetAvatar });
        delete app.globalData.tryOnPetAvatar;
        setTimeout(() => this.drawTryOn(), 300);
      } else {
        get('/api/pet/detail/' + petId).then(res => {
          if (res.code === 200 && res.data && res.data.avatar) {
            this.setData({ petPhotoPath: res.data.avatar });
            this.drawTryOn();
          }
        });
      }
    }

    // 尝试从 globalData 获取 tryOnConfig
    const app = getApp();
    if (app.globalData.tryOnConfig) {
      const cfg = app.globalData.tryOnConfig;
      this.setData({
        selectedStyle: cfg.selectedStyle || {},
        selectedFabric: cfg.selectedFabric || {},
        selectedPattern: cfg.selectedPattern || {},
        customText: cfg.customText || this.data.customText,
        textColor: cfg.textColor || this.data.textColor,
        patternMode: cfg.patternMode || 'tile',
        placedPatterns: cfg.placedPatterns || [],
        patternX: cfg.patternX || 0,
        patternY: cfg.patternY || 0,
        patternSize: cfg.patternSize || 60
      });
      delete app.globalData.tryOnConfig;
    }
  },

  onReady() {
    this._initCanvas();
  },

  onShow() {
    // 从其他页面返回时可能触发重绘
    if (this.data.petPhotoPath && this._canvasNode) {
      setTimeout(() => this.drawTryOn(), 300);
    }
  },

  // ===== 数据加载 =====
  _loadConfig(styleId, fabricId, patternId) {
    // 如果已有 globalData 配置则跳过 API 调用
    if (this.data.selectedStyle.id) return;

    const promises = [];
    if (styleId) {
      promises.push(
        get('/api/style/detail/' + styleId).then(res => {
          if (res.code === 200 && res.data) this.setData({ selectedStyle: res.data });
        })
      );
    }
    if (fabricId) {
      promises.push(
        get('/api/fabric/detail/' + fabricId).then(res => {
          if (res.code === 200 && res.data) this.setData({ selectedFabric: res.data });
        })
      );
    }
    if (patternId) {
      promises.push(
        get('/api/pattern/detail/' + patternId).then(res => {
          if (res.code === 200 && res.data) this.setData({ selectedPattern: res.data });
        })
      );
    }
    return Promise.all(promises);
  },

  // ===== Canvas 初始化 =====
  _initCanvas() {
    const query = wx.createSelectorQuery();
    query.select('#tryonCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0]) return;
      this._canvasNode = res[0].node;
      this._ctx = this._canvasNode.getContext('2d');
      const dpr = wx.getSystemInfoSync().pixelRatio;
      this._dpr = dpr;
      this._canvasW = res[0].width;
      this._canvasH = res[0].height;

      this._canvasNode.width = res[0].width * dpr;
      this._canvasNode.height = res[0].height * dpr;
      this._ctx.scale(dpr, dpr);

      // 如果有照片数据，立即绘制
      if (this.data.petPhotoPath) {
        this.drawTryOn();
      }
    });
  },

  // ===== 照片选择 =====
  choosePhoto() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFilePaths[0];
        // 获取图片尺寸
        wx.getImageInfo({
          src: tempPath,
          success: (info) => {
            this.setData({
              petPhotoPath: tempPath,
              photoWidth: info.width,
              photoHeight: info.height,
              // 重置变换
              clothingX: 0,
              clothingY: 0,
              clothingScale: 1.0,
              clothingRotation: 0
            });
            // 确保 canvas 已初始化
            if (this._canvasNode) {
              this.drawTryOn();
            } else {
              this._initCanvas();
            }
          }
        });
      }
    });
  },

  // ===== 重置变换 =====
  resetTransform() {
    this.setData({
      clothingX: 0,
      clothingY: 0,
      clothingScale: 1.0,
      clothingRotation: 0,
      clothingOpacity: 0.85
    });
    this.drawTryOn();
  },

  // ===== Slider 事件 =====
  onScaleChange(e) {
    this.setData({ clothingScale: e.detail.value });
    this.drawTryOn();
  },
  onRotateChange(e) {
    this.setData({ clothingRotation: e.detail.value });
    this.drawTryOn();
  },
  onOpacityChange(e) {
    this.setData({ clothingOpacity: e.detail.value });
    this.drawTryOn();
  },

  // ===== 主渲染管线 =====
  drawTryOn() {
    if (!this._canvasNode || !this._ctx) return;
    const ctx = this._ctx;
    const w = this._canvasW;
    const h = this._canvasH;
    const canvas = this._canvasNode;

    // Step 1: 清空画布
    ctx.clearRect(0, 0, w, h);

    // 如果没有宠物照片，画占位背景
    if (!this.data.petPhotoPath) {
      ctx.fillStyle = '#f0ede6';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#B5AF98';
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('请选择宠物照片', w / 2, h / 2);
      return;
    }

    // Step 2: 加载并绘制宠物照片
    const petImg = canvas.createImage();
    petImg.src = this.data.petPhotoPath;

    petImg.onload = () => {
      // 计算照片在 Canvas 中的绘制区域（保持宽高比，居中裁剪填充）
      const pw = petImg.width;
      const ph = petImg.height;
      const scale = Math.max(w / pw, h / ph);
      const dw = pw * scale;
      const dh = ph * scale;
      const dx = (w - dw) / 2;
      const dy = (h - dh) / 2;

      ctx.drawImage(petImg, dx, dy, dw, dh);

      // 照片中心作为服装放置参考点
      const cx = w / 2;
      const cy = h / 2;

      // Step 3: 保存上下文并应用服装变换
      ctx.save();

      // 变换原点：照片中心 + 用户偏移
      ctx.translate(cx + this.data.clothingX, cy + this.data.clothingY);
      ctx.rotate(this.data.clothingRotation * Math.PI / 180);
      ctx.scale(this.data.clothingScale, this.data.clothingScale);

      // Step 4: 绘制服装形状
      const styleId = this.data.selectedStyle.id || 0;
      const styleName = this.data.selectedStyle.name || '';
      const drawClothing = getClothingDrawer(styleId, styleName);
      const bw = 140;
      const bh = 160;
      const color = this.data.selectedFabric.colorCode || '#E8A87C';

      ctx.globalAlpha = this.data.clothingOpacity;
      drawClothing(ctx, 0, 0, bw, bh, color);

      // Step 5: 绘制图案（在变换后的坐标系中）
      const patternConfig = {
        patternMode: this.data.patternMode || 'tile',
        selectedPattern: this.data.selectedPattern || {},
        patternX: this.data.patternX || 0,
        patternY: this.data.patternY || 0,
        patternSize: this.data.patternSize || 60,
        placedPatterns: this.data.placedPatterns || [],
        activePlacedIndex: -1  // 试穿页不处理拖拽高亮
      };

      // 图案 drawClothing 适配：在变换坐标系中用 (0,0) 作为中心
      const drawClothingForPattern = (fill) => drawClothing(ctx, 0, 0, bw, bh, fill);

      drawPatterns(ctx, 0, -20, canvas, patternConfig, drawClothingForPattern).then(() => {
        // Step 6: 绘制文字（在变换后的坐标系中）
        if (this.data.customText) {
          const tx = this.data.textX || 0;
          const ty = -20 + (this.data.textY || 50);
          ctx.fillStyle = this.data.textColor || '#000000';
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.data.customText, tx, ty);
        }

        // Step 7: 恢复上下文
        ctx.globalAlpha = 1.0;
        ctx.restore();

        // 可选：绘制服装边界框（辅助定位）
        this._drawBoundingBox(ctx, cx, cy);
      });

      // 如果图案加载失败（Promise 未 resolve），用 setTimeout 兜底恢复
      setTimeout(() => {
        ctx.globalAlpha = 1.0;
        try { ctx.restore(); } catch (e) {}
      }, 3000);
    };

    petImg.onerror = () => {
      ctx.fillStyle = '#f0ede6';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#B5AF98';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('照片加载失败，请重试', w / 2, h / 2);
    };
  },

  // 绘制服装边界框（用于辅助定位）
  _drawBoundingBox(ctx, cx, cy) {
    const scale = this.data.clothingScale;
    const bw = 140 * scale;
    const bh = 160 * scale;
    const angle = this.data.clothingRotation * Math.PI / 180;
    const tx = cx + this.data.clothingX;
    const ty = cy + this.data.clothingY;

    ctx.save();
    ctx.strokeStyle = 'rgba(122,158,107,0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.translate(tx, ty);
    ctx.rotate(angle);
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.setLineDash([]);
    ctx.restore();
  },

  // ===== 触摸手势系统 =====
  onCanvasTouchStart(e) {
    if (!this.data.petPhotoPath) return;
    const touches = e.touches;

    if (touches.length === 1) {
      // 单指：移动
      this._touchState = {
        mode: 'move',
        startX: touches[0].x,
        startY: touches[0].y,
        startClothingX: this.data.clothingX,
        startClothingY: this.data.clothingY
      };
    } else if (touches.length === 2) {
      // 双指：缩放 + 旋转
      const dx = touches[1].x - touches[0].x;
      const dy = touches[1].y - touches[0].y;
      this._touchState = {
        mode: 'pinch',
        startDistance: Math.sqrt(dx * dx + dy * dy),
        startAngle: Math.atan2(dy, dx) * 180 / Math.PI,
        startScale: this.data.clothingScale,
        startRotation: this.data.clothingRotation
      };
    }
  },

  onCanvasTouchMove(e) {
    if (!this._touchState || !this.data.petPhotoPath) return;
    const touches = e.touches;

    if (this._touchState.mode === 'move' && touches.length === 1) {
      const dx = touches[0].x - this._touchState.startX;
      const dy = touches[0].y - this._touchState.startY;
      this.setData({
        clothingX: this._touchState.startClothingX + dx,
        clothingY: this._touchState.startClothingY + dy
      });
      // 防抖重绘
      this._throttleDraw();
    } else if (this._touchState.mode === 'pinch' && touches.length === 2) {
      const dx = touches[1].x - touches[0].x;
      const dy = touches[1].y - touches[0].y;
      const newDist = Math.sqrt(dx * dx + dy * dy);
      const newAngle = Math.atan2(dy, dx) * 180 / Math.PI;

      let scale = this._touchState.startScale * (newDist / this._touchState.startDistance);
      scale = Math.max(0.3, Math.min(3.0, scale));

      let rotation = this._touchState.startRotation + (newAngle - this._touchState.startAngle);
      // 规范化到 [-180, 180]
      while (rotation > 180) rotation -= 360;
      while (rotation < -180) rotation += 360;

      this.setData({
        clothingScale: scale,
        clothingRotation: Math.round(rotation)
      });
      this._throttleDraw();
    }
  },

  onCanvasTouchEnd() {
    this._touchState = null;
    this._throttleTimer = null;
    // 最后再绘制一次保证最终状态
    this.drawTryOn();
  },

  // 30ms 防抖绘制
  _throttleDraw() {
    if (this._throttleTimer) return;
    this._throttleTimer = setTimeout(() => {
      this._throttleTimer = null;
      this.drawTryOn();
    }, 30);
  },

  // ===== 导出图片 =====
  doExport() {
    if (!this.data.petPhotoPath) {
      wx.showToast({ title: '请先选择宠物照片', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '导出中...' });
    wx.canvasToTempFilePath({
      canvas: this._canvasNode,
      success: (res) => {
        wx.hideLoading();
        // 保存到相册
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.showToast({ title: '已保存到相册', icon: 'success' });
          },
          fail: (err) => {
            if (err.errMsg && err.errMsg.includes('auth deny')) {
              wx.showModal({
                title: '需要相册权限',
                content: '请在设置中允许小程序保存图片到相册',
                showCancel: false
              });
            } else {
              wx.showToast({ title: '保存失败', icon: 'none' });
            }
          }
        });
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '导出失败，请重试', icon: 'none' });
      }
    });
  },

  // ===== 应用到定制流程 =====
  doApply() {
    if (!this.data.petPhotoPath) {
      wx.showToast({ title: '请先选择宠物照片', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '生成中...' });
    wx.canvasToTempFilePath({
      canvas: this._canvasNode,
      success: (res) => {
        wx.hideLoading();
        const app = getApp();
        // 将试穿结果传给 custom 页面
        app.globalData.tryOnPreviewImage = res.tempFilePath;

        // 同时存储当前服装配置，方便 custom 页面恢复
        app.globalData.tryOnConfig = {
          selectedStyle: this.data.selectedStyle,
          selectedFabric: this.data.selectedFabric,
          selectedPattern: this.data.selectedPattern,
          customText: this.data.customText,
          textColor: this.data.textColor,
          patternMode: this.data.patternMode,
          patternX: this.data.patternX,
          patternY: this.data.patternY,
          patternSize: this.data.patternSize,
          placedPatterns: this.data.placedPatterns
        };

        wx.showToast({ title: '已应用', icon: 'success', duration: 1200 });
        setTimeout(() => wx.navigateBack(), 1200);
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '生成失败，请重试', icon: 'none' });
      }
    });
  }
});
