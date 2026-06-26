const { get } = require('../../utils/request');
const { prefetchImages } = require('../../utils/image-loader');

Page({
  data: {
    styles: []
  },

  onLoad() {
    this.loadStyles();
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 });
    }
    this.loadStyles();
  },

  loadStyles() {
    get('/api/style/list').then(res => {
      if (res.code === 200) {
        // 用 wx.downloadFile 下载 HTTP 图片到本地，绕过 Android WebView 拦截
        prefetchImages(res.data).then(data => {
          this.setData({ styles: data });
        });
      }
    }).catch(() => {
      this.setData({
        styles: [
          { id: 1, name: '萌宠卫衣', image: '', category: '卫衣', price: 59.00 },
          { id: 2, name: '卡通T恤', image: '', category: 'T恤', price: 39.00 },
          { id: 3, name: '公主裙', image: '', category: '裙子', price: 69.00 },
          { id: 4, name: '加厚外套', image: '', category: '外套', price: 89.00 }
        ]
      });
    });
  },

  goCustom() {
    wx.navigateTo({ url: '/pages/category/category' });
  },

  goPet() {
    wx.navigateTo({ url: '/pages/pet/pet' });
  },

  goOrder() {
    wx.switchTab({ url: '/pages/order-list/order-list' });
  },

  goProfile() {
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  goTryOn() {
    wx.navigateTo({ url: '/pages/tryon/tryon' });
  },

  goCategory() {
    wx.navigateTo({ url: '/pages/category/category' });
  },

  goStyleDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/custom/custom?styleId=${id}` });
  },

  startCustom(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/custom/custom?styleId=${id}` });
  }
});
