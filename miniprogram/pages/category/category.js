const { get } = require('../../utils/request');
const { prefetchImages } = require('../../utils/image-loader');

Page({
  data: {
    activeTab: 'style',
    keyword: '',
    styles: [],
    fabrics: [],
    patterns: []
  },

  onLoad() {
    this.loadAll();
  },

  onShow() {
    this.loadAll();
  },

  loadAll() {
    this.loadStyles();
    this.loadFabrics();
    this.loadPatterns();
  },

  loadStyles() {
    get('/api/style/list').then(res => {
      if (res.code === 200) {
        prefetchImages(res.data).then(data => this.setData({ styles: data }));
      }
    }).catch(() => {
      this.setData({
        styles: [
          { id: 1, name: '萌宠卫衣', image: '', category: '卫衣', price: 59.00 },
          { id: 2, name: '卡通T恤', image: '', category: 'T恤', price: 39.00 },
          { id: 3, name: '公主裙', image: '', category: '裙子', price: 69.00 },
          { id: 4, name: '加厚外套', image: '', category: '外套', price: 89.00 },
          { id: 5, name: '可爱背带裤', image: '', category: '配饰', price: 49.00 }
        ]
      });
    });
  },

  loadFabrics() {
    get('/api/fabric/list').then(res => {
      if (res.code === 200) {
        prefetchImages(res.data).then(data => this.setData({ fabrics: data }));
      }
    }).catch(() => {
      this.setData({
        fabrics: [
          { id: 1, name: '纯棉面料', color: '经典白', colorCode: '#FFFFFF', extraPrice: 0 },
          { id: 2, name: '纯棉面料', color: '活力红', colorCode: '#FF4444', extraPrice: 0 },
          { id: 3, name: '纯棉面料', color: '天空蓝', colorCode: '#4488FF', extraPrice: 0 },
          { id: 4, name: '纯棉面料', color: '樱花粉', colorCode: '#FF88CC', extraPrice: 0 },
          { id: 5, name: '珊瑚绒', color: '温暖黄', colorCode: '#FFCC44', extraPrice: 10 },
          { id: 6, name: '牛仔布', color: '经典蓝', colorCode: '#3366AA', extraPrice: 15 },
          { id: 7, name: '亚麻面料', color: '自然绿', colorCode: '#66AA66', extraPrice: 5 },
          { id: 8, name: '丝绸面料', color: '高贵紫', colorCode: '#AA66CC', extraPrice: 20 }
        ]
      });
    });
  },

  loadPatterns() {
    get('/api/pattern/list').then(res => {
      if (res.code === 200) {
        prefetchImages(res.data).then(data => this.setData({ patterns: data }));
      }
    }).catch(() => {
      this.setData({
        patterns: [
          { id: 1, name: '小星星', image: '' },
          { id: 2, name: '爱心', image: '' },
          { id: 3, name: '小骨头', image: '' },
          { id: 4, name: '爪印', image: '' },
          { id: 5, name: '皇冠', image: '' },
          { id: 6, name: '圣诞树', image: '' },
          { id: 7, name: '南瓜灯', image: '' },
          { id: 8, name: '生日快乐', image: '' }
        ]
      });
    });
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab });
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
  },

  doSearch() {
    wx.showToast({ title: '搜索功能演示', icon: 'none' });
  },

  goCustom(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/custom/custom?styleId=${id}` });
  }
});
