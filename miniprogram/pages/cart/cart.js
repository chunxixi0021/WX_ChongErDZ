const { get, put, del } = require('../../utils/request');
const { prefetchImages } = require('../../utils/image-loader');
const app = getApp();

Page({
  data: {
    carts: [],
    totalPrice: 0,
    selectedIds: [],
    selectAll: false
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
    // 1. 立刻用缓存渲染（包含乐观项），0延迟
    const cached = wx.getStorageSync('cart_cache');
    if (cached && cached.length) {
      this.setData({ carts: cached });
      const savedSelected = (wx.getStorageSync('cart_selected_ids') || []).map(Number);
      // 自动勾选乐观项（刚从定制页加进来的）
      const autoIds = cached.filter(c => c._optimistic).map(c => c.id);
      const cacheIds = cached.map(c => c.id);
      let validSelected = savedSelected.filter(id => cacheIds.includes(id));
      // 合并自动勾选的乐观项
      autoIds.forEach(id => {
        if (!validSelected.includes(id)) validSelected.push(id);
      });
      this.setData({ selectedIds: validSelected });
      this._markChecked();
      this.calcTotal();
    }
    // 2. 后台静默刷新真实数据
    this.loadCart();
  },

  loadCart() {
    if (!app.globalData.token) {
      this.setData({ carts: [], totalPrice: 0, selectedIds: [], selectAll: false });
      wx.removeStorageSync('cart_cache');
      wx.removeStorageSync('cart_selected_ids');
      return;
    }
    get('/api/cart/list').then(res => {
      if (res.code === 200) {
        const serverList = res.data || [];
        const oldCarts = this.data.carts;
        const oldSelected = this.data.selectedIds;

        // 核心：乐观项的 Canvas 预览图要保留，不能被服务器空数据覆盖
        const mergedList = this._mergeCarts(oldCarts, serverList);

        // 乐观项ID → 真实项ID映射
        const newSelectedIds = this._mergeIds(oldSelected, oldCarts, mergedList);

        this.setData({ carts: mergedList, selectedIds: newSelectedIds });
        this._markChecked();
        this.calcTotal();

        // 缓存只存真实数据（去掉 _optimistic 标记和 temp 预览图）
        wx.setStorageSync('cart_cache', mergedList);
        wx.setStorageSync('cart_selected_ids', newSelectedIds);

        // 后台异步下载图片
        prefetchImages(mergedList).then(data => {
          const ids = this.data.selectedIds.map(Number);
          data.forEach(c => { c._checked = ids.includes(Number(c.id)); });
          this.setData({ carts: data });
        });
      }
    }).catch(() => {
      if (!this.data.carts.length) {
        this.setData({ carts: [], totalPrice: 0, selectedIds: [], selectAll: false });
      }
    });
  },

  // 合并缓存中的乐观项和服务器返回的真实数据，保留 Canvas 预览图
  _mergeCarts(oldCarts, serverList) {
    const result = [];
    const usedServerIds = new Set();

    oldCarts.forEach(oldItem => {
      if (oldItem._optimistic) {
        // 乐观项：找匹配的服务器数据（款式+面料+图案+文字一致的最新项）
        const match = serverList.find(s =>
          !usedServerIds.has(Number(s.id)) &&
          s.styleId === oldItem.styleId &&
          s.fabricId === oldItem.fabricId &&
          s.patternId === oldItem.patternId &&
          s.customText === oldItem.customText
        );
        if (match) {
          // 保留 Canvas 导出的定制预览图！
          const merged = Object.assign({}, match, {
            previewImage: oldItem.previewImage || match.previewImage,
            _optimistic: false
          });
          result.push(merged);
          usedServerIds.add(Number(match.id));
        } else {
          // 服务器还没这条数据，保留乐观项
          result.push(oldItem);
        }
      } else {
        // 非乐观项：找服务器中是否还存在
        const exists = serverList.find(s => Number(s.id) === Number(oldItem.id));
        if (exists) {
          // 如果旧缓存有预览图且服务器还没有，保留缓存的预览图
          const merged = Object.assign({}, exists, {
            previewImage: (oldItem.previewImage && !exists.previewImage)
              ? oldItem.previewImage : exists.previewImage
          });
          result.push(merged);
          usedServerIds.add(Number(exists.id));
        }
        // 旧项在服务器已不存在 → 丢弃
      }
    });

    // 服务器有但缓存没有的新项（比如别的设备加的）
    serverList.forEach(s => {
      if (!usedServerIds.has(Number(s.id))) {
        result.push(s);
      }
    });

    return result;
  },

  // 乐观临时ID → 真实ID映射
  _mergeIds(selectedIds, oldCarts, newCarts) {
    // 全部转数字，杜绝类型不一致
    const ids = selectedIds.map(Number);
    const result = [];
    const usedIds = new Set();
    ids.forEach(oldId => {
      const oldItem = oldCarts.find(c => Number(c.id) === oldId);
      if (!oldItem) return;
      if (!oldItem._optimistic) {
        if (newCarts.some(c => Number(c.id) === oldId)) {
          result.push(oldId);
          usedIds.add(oldId);
        }
      } else {
        // 乐观项 → 匹配真实项（根据款式+面料+图案+文字匹配）
        const realItem = newCarts.find(c =>
          !usedIds.has(Number(c.id)) &&
          c.styleId === oldItem.styleId &&
          c.fabricId === oldItem.fabricId &&
          c.patternId === oldItem.patternId &&
          c.customText === oldItem.customText
        );
        if (realItem) {
          result.push(Number(realItem.id));
          usedIds.add(Number(realItem.id));
        }
      }
    });
    return result;
  },

  // 给 carts 中每项打 _checked 标记（WXML 直接用，避免模板类型问题）
  _markChecked() {
    const ids = this.data.selectedIds.map(Number);
    const carts = this.data.carts.map(c => {
      c._checked = ids.includes(Number(c.id));
      return c;
    });
    this.setData({ carts });
  },

  calcTotal() {
    let total = 0;
    const { carts, selectedIds } = this.data;
    // 转数字确保 includes 正确匹配
    const ids = selectedIds.map(Number);
    carts.forEach(item => {
      if (ids.includes(Number(item.id))) {
        total += parseFloat(item.totalPrice);
      }
    });
    const selectAll = carts.length > 0 && ids.length === carts.length;
    this.setData({ totalPrice: total.toFixed(2), selectAll: selectAll });
  },

  toggleSelect(e) {
    // dataset 传过来是字符串，转成数字和 cart.id 类型一致
    const id = Number(e.currentTarget.dataset.id);
    let selectedIds = [...this.data.selectedIds];
    const idx = selectedIds.indexOf(id);
    if (idx >= 0) {
      selectedIds.splice(idx, 1);
    } else {
      selectedIds.push(id);
    }
    this.setData({ selectedIds: selectedIds });
    this._markChecked();
    this.calcTotal();
    wx.setStorageSync('cart_selected_ids', selectedIds);
  },

  toggleSelectAll() {
    if (this.data.selectAll) {
      this.setData({ selectedIds: [], selectAll: false });
      wx.setStorageSync('cart_selected_ids', []);
    } else {
      const allIds = this.data.carts.filter(c => !c._optimistic).map(c => Number(c.id));
      this.setData({ selectedIds: allIds, selectAll: true });
      wx.setStorageSync('cart_selected_ids', allIds);
    }
    this._markChecked();
    this.calcTotal();
  },

  changeQty(e) {
    const id = Number(e.currentTarget.dataset.id);
    const delta = parseInt(e.currentTarget.dataset.delta);
    const item = this.data.carts.find(c => c.id === id);
    if (!item) return;

    const newQty = item.quantity + delta;
    if (newQty < 1) return;

    const newTotal = item.unitPrice * newQty;
    put('/api/cart/update', { id, quantity: newQty, totalPrice: newTotal }).then(() => {
      this.loadCart();
    }).catch(() => {
      wx.showToast({ title: '更新失败', icon: 'none' });
    });
  },

  deleteItem(e) {
    const id = Number(e.currentTarget.dataset.id);
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该商品吗？',
      success: (res) => {
        if (res.confirm) {
          del(`/api/cart/delete/${id}`).then(() => {
            const selectedIds = this.data.selectedIds.filter(sid => sid !== id);
            this.setData({ selectedIds: selectedIds });
            wx.setStorageSync('cart_selected_ids', selectedIds);
            this.loadCart();
          }).catch(() => {
            wx.showToast({ title: '删除失败', icon: 'none' });
          });
        }
      }
    });
  },

  deleteSelected() {
    if (this.data.selectedIds.length === 0) {
      wx.showToast({ title: '请先勾选商品', icon: 'none' });
      return;
    }
    wx.showModal({
      title: '批量删除',
      content: `确定要删除选中的 ${this.data.selectedIds.length} 件商品吗？`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          const delTasks = this.data.selectedIds.map(id => del(`/api/cart/delete/${id}`));
          Promise.all(delTasks).then(() => {
            wx.hideLoading();
            wx.showToast({ title: '已删除', icon: 'success' });
            this.setData({ selectedIds: [] });
            wx.setStorageSync('cart_selected_ids', []);
            this.loadCart();
          }).catch(() => {
            wx.hideLoading();
            wx.showToast({ title: '部分删除失败', icon: 'none' });
            this.loadCart();
          });
        }
      }
    });
  },

  goCustom() {
    wx.navigateTo({ url: '/pages/category/category' });
  },

  goCheckout() {
    const { selectedIds, carts } = this.data;
    // 过滤掉乐观项（暂未同步到服务器的），ID统一转数字
    const realIds = selectedIds.map(Number).filter(id => {
      const item = carts.find(c => Number(c.id) === id);
      return item && !item._optimistic;
    });
    if (realIds.length === 0) {
      wx.showToast({ title: '请先勾选要结算的商品', icon: 'none' });
      return;
    }
    // 重新计算选中商品的真实总价
    let realTotal = 0;
    realIds.forEach(id => {
      const item = carts.find(c => c.id === id);
      if (item) realTotal += parseFloat(item.totalPrice);
    });

    wx.showLoading({ title: '加载中...' });
    const cartIds = realIds.join(',');
    wx.navigateTo({
      url: `/pages/order/order?cartIds=${cartIds}&total=${realTotal.toFixed(2)}`,
      success: () => wx.hideLoading(),
      fail: () => wx.hideLoading()
    });
  }
});
