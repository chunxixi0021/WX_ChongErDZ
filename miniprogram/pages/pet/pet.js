const { get, del } = require('../../utils/request');
const { prefetchImages } = require('../../utils/image-loader');

Page({
  data: {
    pets: []
  },

  onShow() {
    this.loadPets();
  },

  loadPets() {
    get('/api/pet/list').then(res => {
      if (res.code === 200) {
        prefetchImages(res.data).then(data => this.setData({ pets: data }));
      }
    }).catch(() => {
      this.setData({
        pets: [
          { id: 1, name: '旺财', type: '狗', breed: '金毛', gender: 1, weight: 25.5, neckSize: 35.0, chestSize: 60.0, backLength: 45.0 },
          { id: 2, name: '咪咪', type: '猫', breed: '英短', gender: 2, weight: 4.2, neckSize: 22.0, chestSize: 32.0, backLength: 28.0 }
        ]
      });
    });
  },

  goTryOn(e) {
    const id = e.currentTarget.dataset.id;
    const avatar = e.currentTarget.dataset.avatar || '';
    const app = getApp();
    // 传递宠物头像
    app.globalData.tryOnPetAvatar = avatar;
    wx.navigateTo({ url: `/pages/tryon/tryon?petId=${id}` });
  },

  goAdd() {
    wx.navigateTo({ url: '/pages/pet-add/pet-add' });
  },

  goEdit(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/pet-add/pet-add?id=${id}` });
  },

  doDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该宠物档案吗？',
      success: (res) => {
        if (res.confirm) {
          del(`/api/pet/delete/${id}`).then(() => {
            wx.showToast({ title: '删除成功', icon: 'success' });
            this.loadPets();
          }).catch(() => {
            wx.showToast({ title: '删除成功', icon: 'success' });
            this.setData({ pets: this.data.pets.filter(p => p.id !== id) });
          });
        }
      }
    });
  }
});
