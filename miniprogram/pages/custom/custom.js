const { get, post } = require('../../utils/request');
const { prefetchImages } = require('../../utils/image-loader');
const { getClothingDrawer } = require('../../utils/clothing-shapes');
const { drawPatterns } = require('../../utils/pattern-renderer');

Page({
  data: {
    step: 1,
    styles: [],
    fabrics: [],
    patterns: [],
    selectedStyle: {},
    selectedFabric: {},
    selectedFabricName: '',  // 第一步：选面料名称
    fabricNames: [],          // 去重后的面料名称列表
    colorFabrics: [],         // 当前选中面料名称下的颜色列表
    selectedPattern: {},
    customText: '',
    textColor: '#000000',
    textX: 0,
    textY: 50,
    colorList: ['#000000', '#FFFFFF', '#FF4444', '#4488FF', '#FFCC44', '#66AA66', '#AA66CC', '#FF88CC'],
    totalPrice: 0,
    // 图案模式: 'tile'=平铺 | 'single'=居中单个 | 'drag'=自由拖拽多图案
    patternMode: 'tile',
    // tile/single 用的单个图案定位
    patternX: 0,
    patternY: 0,
    patternSize: 60,
    // drag 模式：已放置的图案列表
    placedPatterns: [],
    activePlacedIndex: -1,
    // 试穿预览图：从试穿页"应用到定制"带回的合成图
    tryOnPreviewImage: ''
  },

  onLoad(options) {
    // 暂存预选款式ID
    this._presetStyleId = options.styleId ? parseInt(options.styleId) : null;
  },

  onReady() {
    // 加载数据，如果从分类跳过来则预选中款式（但不自动跳步骤）
    this.loadData().then(() => {
      if (this._presetStyleId) {
        const style = this.data.styles.find(s => s.id === this._presetStyleId);
        if (style) {
          this.setData({ selectedStyle: style });
          this.calcPrice();
        }
      }
    });
  },

  onShow() {
    // 从试穿页返回时，获取试穿预览图（宠物照片+服装合成的效果图）
    // 不在页面上展示，只在加入购物车时使用
    const app = getApp();
    if (app.globalData.tryOnPreviewImage) {
      this.setData({ tryOnPreviewImage: app.globalData.tryOnPreviewImage });
      // 恢复试穿时的配置（款式/面料/图案/文字等），保持用户在试穿页调整的结果
      if (app.globalData.tryOnConfig) {
        const cfg = app.globalData.tryOnConfig;
        this.setData({
          selectedStyle: cfg.selectedStyle || this.data.selectedStyle,
          selectedFabric: cfg.selectedFabric || this.data.selectedFabric,
          selectedPattern: cfg.selectedPattern || this.data.selectedPattern,
          customText: cfg.customText || this.data.customText,
          textColor: cfg.textColor || this.data.textColor,
          patternMode: cfg.patternMode || 'tile',
          placedPatterns: cfg.placedPatterns || [],
          patternX: cfg.patternX || 0,
          patternY: cfg.patternY || 0,
          patternSize: cfg.patternSize || 60
        });
        this.calcPrice();
        delete app.globalData.tryOnConfig;
      }
    }
  },

  loadData() {
    return Promise.all([
      get('/api/style/list').then(res => {
        if (res.code === 200) return prefetchImages(res.data).then(data => this.setData({ styles: data }));
      }),
      get('/api/fabric/list').then(res => {
        if (res.code === 200) {
          const fabrics = res.data;
          // 去重得到面料名称列表
          const nameSet = new Set(fabrics.map(f => f.name));
          const fabricNames = [...nameSet];
          this.setData({ fabrics, fabricNames });
        }
      }),
      get('/api/pattern/list').then(res => {
        if (res.code === 200) return prefetchImages(res.data).then(data => this.setData({ patterns: data }));
      })
    ]);
  },

  selectStyle(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({ selectedStyle: item });
    this.calcPrice();
    this.drawPreview();
  },

  // 第一步：选择面料名称（自动选中第一个颜色）
  selectFabricName(e) {
    const name = e.currentTarget.dataset.name;
    const colorFabrics = this.data.fabrics.filter(f => f.name === name);
    const firstColor = colorFabrics.length > 0 ? colorFabrics[0] : {};
    this.setData({
      selectedFabricName: name,
      colorFabrics: colorFabrics,
      selectedFabric: firstColor  // 自动选第一个颜色
    });
    this.calcPrice();
    this.drawPreview();
  },

  // 第二步：选择该面料下的颜色
  selectFabric(e) {
    const item = e.currentTarget.dataset.item;
    this.setData({ selectedFabric: item });
    this.calcPrice();
    this.drawPreview();
  },

  selectPattern(e) {
    const item = e.currentTarget.dataset.item;
    if (!item) {
      // "不添加"：清空
      this.setData({ selectedPattern: {}, placedPatterns: [], patternX: 0, patternY: 0 });
    } else if (this.data.patternMode === 'drag') {
      // 拖拽模式：追加到列表
      const placed = this.data.placedPatterns.concat([{
        id: item.id,
        name: item.name,
        image: item.image,
        x: 0, y: 0,
        size: 55
      }]);
      this.setData({ placedPatterns: placed, selectedPattern: item });
    } else {
      // tile/single 模式：替换单个
      this.setData({ selectedPattern: item, patternX: 0, patternY: 0 });
    }
    this.drawPreview();
  },

  removePlacedPattern(e) {
    const idx = e.currentTarget.dataset.index;
    const placed = this.data.placedPatterns.filter((_, i) => i !== idx);
    this.setData({ placedPatterns: placed, activePlacedIndex: -1 });
    this.drawPreview();
  },

  clearPlacedPatterns() {
    this.setData({ placedPatterns: [], activePlacedIndex: -1 });
    this.drawPreview();
  },

  switchPatternMode(e) {
    const mode = e.currentTarget.dataset.mode;
    const update = { patternMode: mode, patternX: 0, patternY: 0 };
    // 切换到 drag 模式时，把当前单个图案迁移到列表
    if (mode === 'drag' && this.data.selectedPattern.id) {
      const placed = [{
        id: this.data.selectedPattern.id,
        name: this.data.selectedPattern.name,
        image: this.data.selectedPattern.image,
        x: 0, y: 0,
        size: 55
      }];
      update.placedPatterns = placed;
    }
    if (mode !== 'drag') {
      update.placedPatterns = [];
    }
    this.setData(update);
    this.drawPreview();
  },

  // ===== 拖拽（图案 + 文字） =====
  _hitTestText(touchX, touchY) {
    if (!this.data.customText || !this._cx || !this._cy) return false;
    const tx = this._cx + (this.data.textX || 0);
    const ty = this._cy + (this.data.textY || 50);
    // 文字包围盒估算：宽 ~ 文字长度*10, 高 ~ 24
    const tw = Math.max((this.data.customText.length * 10), 40);
    return Math.abs(touchX - tx) < tw / 2 + 8 && Math.abs(touchY - ty) < 18;
  },

  onPatternTouchStart(e) {
    if (!this._cx || !this._cy) return;
    const touch = e.touches[0];

    // 优先级1：拖拽模式下的图案
    if (this.data.patternMode === 'drag' && this.data.placedPatterns.length > 0) {
      const placed = this.data.placedPatterns;
      let hitIdx = -1;
      for (let i = placed.length - 1; i >= 0; i--) {
        const p = placed[i];
        const pCanvasX = this._cx + (p.x || 0);
        const pCanvasY = this._cy - 20 + (p.y || 0);
        const half = (p.size || 55) / 2 + 12;
        if (Math.abs(touch.x - pCanvasX) < half && Math.abs(touch.y - pCanvasY) < half) {
          hitIdx = i;
          break;
        }
      }
      if (hitIdx >= 0) {
        this._dragType = 'pattern';
        this._dragIdx = hitIdx;
        this._dragStart = { x: touch.x, y: touch.y };
        this._patternStart = { x: placed[hitIdx].x, y: placed[hitIdx].y };
        this.setData({ activePlacedIndex: hitIdx });
        return;
      }
    }

    // 优先级2：拖拽文字
    if (this._hitTestText(touch.x, touch.y)) {
      this._dragType = 'text';
      this._dragStart = { x: touch.x, y: touch.y };
      this._textStart = { x: this.data.textX || 0, y: this.data.textY || 50 };
      return;
    }
  },

  onPatternTouchMove(e) {
    if (!this._dragType || !this._dragStart) return;
    const touch = e.touches[0];
    const dx = touch.x - this._dragStart.x;
    const dy = touch.y - this._dragStart.y;

    if (this._dragType === 'pattern' && this._dragIdx != null) {
      const key = `placedPatterns[${this._dragIdx}]`;
      this.setData({
        [`${key}.x`]: this._patternStart.x + dx,
        [`${key}.y`]: this._patternStart.y + dy
      });
    } else if (this._dragType === 'text') {
      this.setData({
        textX: this._textStart.x + dx,
        textY: this._textStart.y + dy
      });
    }
    this.drawPreview();
  },

  onPatternTouchEnd() {
    this._dragType = null;
    this._dragIdx = null;
    this._dragStart = null;
    this._patternStart = null;
    this._textStart = null;
    this.setData({ activePlacedIndex: -1 });
  },

  onTextInput(e) {
    // 新输入文字时重置位置到默认
    this.setData({ customText: e.detail.value, textX: 0, textY: 50 });
    this.drawPreview();
  },

  selectTextColor(e) {
    this.setData({ textColor: e.currentTarget.dataset.color });
    this.drawPreview();
  },

  calcPrice() {
    let price = 0;
    if (this.data.selectedStyle.price) {
      price += parseFloat(this.data.selectedStyle.price);
    }
    if (this.data.selectedFabric.extraPrice) {
      price += parseFloat(this.data.selectedFabric.extraPrice);
    }
    this.setData({ totalPrice: price.toFixed(2) });
  },

  drawPreview() {
    const query = wx.createSelectorQuery();
    query.select('#customCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res[0]) return;
      const canvas = res[0].node;
      const ctx = canvas.getContext('2d');
      const dpr = wx.getSystemInfoSync().pixelRatio;
      canvas.width = res[0].width * dpr;
      canvas.height = res[0].height * dpr;
      ctx.scale(dpr, dpr);

      const w = res[0].width;
      const h = res[0].height;
      const cx = w / 2;
      const cy = h / 2;
      // 存储画布中心，供触摸事件使用
      this._cx = cx;
      this._cy = cy;
      const bw = 140;
      const bh = 160;

      // 使用共享的款式绘制函数
      const styleId = this.data.selectedStyle.id || 0;
      const styleName = this.data.selectedStyle.name || '';
      const drawClothing = getClothingDrawer(styleId, styleName);
      // 适配为闭包（固定 canvas 上下文和坐标）
      const drawClothingBound = (fill) => drawClothing(ctx, cx, cy, bw, bh, fill);

      // 提取绘制核心逻辑，方便图案加载后重绘
      const drawBase = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#f8f8f8';
        ctx.fillRect(0, 0, w, h);
        const color = this.data.selectedFabric.colorCode || '#FFFFFF';
        drawClothingBound(color);
      };

      const drawOverlay = () => {
        if (this.data.customText) {
          const tx = cx + (this.data.textX || 0);
          const ty = cy + (this.data.textY || 50);
          ctx.fillStyle = this.data.textColor;
          ctx.font = 'bold 18px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.data.customText, tx, ty);
        }
      };

      // 第一步：绘制底图（面料色）
      drawBase();

      // 第二步：绘制图案（使用共享模块）
      const patternConfig = {
        patternMode: this.data.patternMode || 'tile',
        selectedPattern: this.data.selectedPattern || {},
        patternX: this.data.patternX || 0,
        patternY: this.data.patternY || 0,
        patternSize: this.data.patternSize || 60,
        placedPatterns: this.data.placedPatterns || [],
        activePlacedIndex: this.data.activePlacedIndex
      };
      drawPatterns(ctx, cx, cy, canvas, patternConfig, drawClothingBound).then(() => {
        drawOverlay();
      });
    });
  },

  nextStep() {
    if (this.data.step === 1 && !this.data.selectedStyle.id) {
      wx.showToast({ title: '请选择款式', icon: 'none' });
      return;
    }
    if (this.data.step === 2 && !this.data.selectedFabric.id) {
      wx.showToast({ title: '请选择面料', icon: 'none' });
      return;
    }
    this.setData({ step: this.data.step + 1 });
    // 进入步骤2时 canvas 刚插入 DOM，等渲染完再绘制
    if (this.data.step === 2) {
      setTimeout(() => this.drawPreview(), 200);
    }
  },

  prevStep() {
    this.setData({ step: this.data.step - 1 });
  },

  // 跳转到试穿页面
  goTryOn() {
    const { selectedStyle, selectedFabric, selectedPattern, customText, textColor, patternMode, patternX, patternY, patternSize, placedPatterns } = this.data;
    if (!selectedStyle.id) {
      wx.showToast({ title: '请先选择款式', icon: 'none' });
      return;
    }
    // 通过 globalData 传递复杂对象（避免 URL 过长）
    const app = getApp();
    app.globalData.tryOnConfig = {
      selectedStyle,
      selectedFabric,
      selectedPattern,
      customText,
      textColor,
      patternMode,
      patternX,
      patternY,
      patternSize,
      placedPatterns
    };
    wx.navigateTo({
      url: `/pages/tryon/tryon?styleId=${selectedStyle.id}&fabricId=${selectedFabric.id || 0}&patternId=${selectedPattern.id || 0}&text=${encodeURIComponent(customText)}&textColor=${encodeURIComponent(textColor)}`
    });
  },

  addToCart() {
    const { selectedStyle, selectedFabric, selectedPattern, customText, textColor, totalPrice, tryOnPreviewImage } = this.data;
    if (!selectedStyle.id) {
      wx.showToast({ title: '请选择款式', icon: 'none' });
      return;
    }

    // 如果有试穿预览图（从试穿页"应用到定制"带回），直接使用
    // 否则从 Canvas 导出当前的服装轮廓图
    const usePreviewImage = (previewPath) => {
      // 1. 构建乐观数据：预览图优先用试穿合成图，其次 Canvas 截图，最后款式图
      const finalPreview = previewPath || selectedStyle.image;
      const optimisticItem = {
        id: Date.now(),
        styleId: selectedStyle.id,
        styleName: selectedStyle.name,
        styleImage: selectedStyle.image,
        fabricId: selectedFabric.id || 0,
        fabricName: selectedFabric.name || '',
        fabricColor: selectedFabric.color || '',
        fabricColorCode: selectedFabric.colorCode || '',
        patternId: selectedPattern.id || 0,
        patternName: selectedPattern.name || '',
        patternImage: selectedPattern.image || '',
        customText: customText,
        textColor: textColor,
        unitPrice: totalPrice,
        totalPrice: totalPrice,
        quantity: 1,
        previewImage: finalPreview,
        _optimistic: true
      };

      // 2. 立即写入本地缓存
      const cached = wx.getStorageSync('cart_cache') || [];
      cached.unshift(optimisticItem);
      wx.setStorageSync('cart_cache', cached);

      // 3. 立即跳转购物车
      wx.showToast({ title: '已加入购物车', icon: 'success', duration: 1200 });
      wx.switchTab({ url: '/pages/cart/cart' });

      // 4. 后台：调 API 加入购物车
      const cartItem = {
        styleId: selectedStyle.id,
        fabricId: selectedFabric.id || 0,
        patternId: selectedPattern.id || 0,
        customText: customText,
        textColor: textColor,
        unitPrice: totalPrice,
        quantity: 1,
        previewImage: ''
      };
      post('/api/cart/add', cartItem).then(res => {
        if (res.code === 200 && res.data) {
          const freshCache = wx.getStorageSync('cart_cache') || [];
          const idx = freshCache.findIndex(c => c._optimistic && c.styleId === selectedStyle.id);
          if (idx >= 0) {
            freshCache[idx] = Object.assign(res.data, { _optimistic: false });
          } else {
            freshCache.unshift(Object.assign(res.data, { _optimistic: false }));
          }
          wx.setStorageSync('cart_cache', freshCache);
        }
      }).catch(() => {});

      // 5. 上传预览图到服务器
      //    试穿预览图：已经是本地临时文件，直接上传
      //    Canvas 预览图：已由 _capturePreview 导出为临时文件
      if (previewPath) {
        this._uploadPreviewToServer(previewPath);
      }

      // 6. 清除试穿预览图（已消耗）
      if (tryOnPreviewImage) {
        this.setData({ tryOnPreviewImage: '' });
        const app = getApp();
        delete app.globalData.tryOnPreviewImage;
      }
    };

    // 优先使用试穿预览图（试穿页带回来的合成效果图）
    if (tryOnPreviewImage) {
      usePreviewImage(tryOnPreviewImage);
    } else {
      // 否则从 Canvas 导出当前服装轮廓
      this._capturePreview(tempPath => {
        usePreviewImage(tempPath);
      });
    }
  },

  // 导出 Canvas 为临时图片（本地操作，很快）
  _capturePreview(callback) {
    const query = wx.createSelectorQuery();
    query.select('#customCanvas').fields({ node: true, size: true }).exec((res) => {
      if (!res[0]) { callback(null); return; }
      wx.canvasToTempFilePath({
        canvas: res[0].node,
        success: (tempRes) => callback(tempRes.tempFilePath),
        fail: () => callback(null)
      });
    });
  },

  // 上传 Canvas 预览图到服务器（后台异步，不阻塞）
  _uploadPreviewToServer(tempPath) {
    const app = getApp();
    wx.uploadFile({
      url: app.globalData.baseURL + '/api/file/upload',
      filePath: tempPath,
      name: 'file',
      header: { 'Authorization': app.globalData.token || '' },
      success: (uploadRes) => {
        try {
          const data = JSON.parse(uploadRes.data);
          if (data.code === 200 && data.data && data.data.url) {
            // 更新购物车项的预览图
            post('/api/cart/update-preview', { previewImage: data.data.url });
          }
        } catch (e) {}
      }
    });
  },
});
