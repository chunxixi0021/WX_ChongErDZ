const { get, put } = require('../../utils/request');
const { download } = require('../../utils/image-loader');
const app = getApp();

Page({
  data: {
    userInfo: {},
    stats: { unpay: 0, design: 0, produce: 0, ship: 0 },
    editingNickname: false,
    editNicknameValue: ''
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 3 });
    }
    this.loadUserInfo();
    if (this.data.userInfo.id) {
      this.loadStats();
    }
  },

  onAvatarError() {
    // 图片加载失败立即切到占位图
    const userInfo = this.data.userInfo;
    userInfo.avatar = '/static/images/avatar.png';
    this.setData({ userInfo });
  },

  loadUserInfo() {
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo') || {};
    // 修正相对路径头像
    if (userInfo.avatar && userInfo.avatar.startsWith('/uploads/')) {
      userInfo.avatar = app.globalData.baseURL + userInfo.avatar;
    }
    this.setData({ userInfo });
    // 下载头像到本地（绕过 Android WebView HTTP 拦截）
    if (userInfo.avatar && userInfo.avatar.startsWith('http')) {
      download(userInfo.avatar).then(localPath => {
        // 只有下载成功（路径变了）才更新；失败则保持原 URL + WXS fallback
        // 如果下载返回的仍是 HTTP URL（下载失败），不更新
        if (localPath && localPath !== userInfo.avatar && !localPath.startsWith('http')) {
          const updated = { ...this.data.userInfo, avatar: localPath };
          this.setData({ userInfo: updated });
        }
      });
    }
  },

  loadStats() {
    get('/api/order/list').then(res => {
      if (res.code === 200 && res.data) {
        const list = res.data;
        const stats = {
          unpay: list.filter(o => o.orderStatus === 0).length,
          design: list.filter(o => o.orderStatus === 1).length,
          produce: list.filter(o => o.orderStatus === 2).length,
          ship: list.filter(o => o.orderStatus === 3).length
        };
        this.setData({ stats });
      }
    });
  },

  chooseAvatar() {
    if (!this.data.userInfo.id) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFilePaths[0];
        wx.showLoading({ title: '上传中...' });
        wx.uploadFile({
          url: app.globalData.baseURL + '/api/file/upload',
          filePath: tempPath,
          name: 'file',
          header: { 'Authorization': app.globalData.token || '' },
          success: (uploadRes) => {
            wx.hideLoading();
            try {
              const data = JSON.parse(uploadRes.data);
              if (data.code === 200 && data.data && data.data.url) {
                this.updateAvatar(data.data.url);
              } else {
                wx.showToast({ title: '上传失败', icon: 'none' });
              }
            } catch (e) {
              wx.showToast({ title: '上传失败', icon: 'none' });
            }
          },
          fail: () => {
            wx.hideLoading();
            wx.showToast({ title: '上传失败', icon: 'none' });
          }
        });
      }
    });
  },

  updateAvatar(avatarUrl) {
    // 先下载到本地再存储，避免 Android WebView 拦截 HTTP 图片
    download(avatarUrl).then(localPath => {
      const finalUrl = localPath || avatarUrl;
      put('/api/user/update', { avatar: finalUrl }).then(res => {
        if (res.code === 200) {
          const userInfo = { ...this.data.userInfo, avatar: finalUrl };
          app.globalData.userInfo = userInfo;
          wx.setStorageSync('userInfo', userInfo);
          this.setData({ userInfo });
          wx.showToast({ title: '头像更新成功', icon: 'success' });
        }
      }).catch(() => {
        wx.showToast({ title: '更新失败', icon: 'none' });
      });
    });
  },

  editNickname() {
    const userInfo = this.data.userInfo;
    if (!userInfo.id) return;
    // 切换到编辑模式
    this.setData({
      editingNickname: true,
      editNicknameValue: userInfo.nickname || ''
    }, () => {
      // 自动聚焦输入框（需要设置 focus 属性）
    });
  },

  onNicknameInput(e) {
    this.setData({ editNicknameValue: e.detail.value });
  },

  saveNickname() {
    const newNickname = (this.data.editNicknameValue || '').trim();
    const userInfo = this.data.userInfo;
    if (!newNickname || newNickname === userInfo.nickname) {
      this.setData({ editingNickname: false });
      return;
    }
    wx.showLoading({ title: '保存中...' });
    put('/api/user/update', { nickname: newNickname }).then(apiRes => {
      wx.hideLoading();
      if (apiRes.code === 200) {
        const updated = { ...userInfo, nickname: newNickname };
        app.globalData.userInfo = updated;
        wx.setStorageSync('userInfo', updated);
        this.setData({ userInfo: updated, editingNickname: false });
        wx.showToast({ title: '昵称已更新', icon: 'success' });
      }
    }).catch(() => {
      wx.hideLoading();
      this.setData({ editingNickname: false });
      wx.showToast({ title: '保存失败', icon: 'none' });
    });
  },

  cancelEditNickname() {
    this.setData({ editingNickname: false });
  },

  goLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  goOrders(e) {
    const status = e.currentTarget.dataset.status;
    wx.switchTab({ url: '/pages/order-list/order-list' });
  },

  goPets() {
    wx.navigateTo({ url: '/pages/pet/pet' });
  },

  goComments() {
    wx.navigateTo({ url: '/pages/comment/comment' });
  },

  goCustom() {
    wx.switchTab({ url: '/pages/category/category' });
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          app.globalData.token = null;
          app.globalData.userInfo = null;
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          this.setData({ userInfo: {}, stats: { unpay: 0, design: 0, produce: 0, ship: 0 } });
          // 立即跳转登录页，无延迟
          wx.reLaunch({ url: '/pages/login/login' });
        }
      }
    });
  }
});
