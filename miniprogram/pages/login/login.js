const { get, post } = require('../../utils/request');
const app = getApp();

// ===== 设备持久化 ID 管理（整个文件只有一个生成入口） =====
const DEVICE_KEY = '_device_openid';

function getDeviceOpenid() {
  // 1. 先从 Storage 读取（跨会话持久化）
  let openid = wx.getStorageSync(DEVICE_KEY);
  // 2. Storage 为空时，尝试从 globalData 恢复（同会话内防丢失）
  if ((!openid || openid.length < 6) && app.globalData._deviceOpenid) {
    openid = app.globalData._deviceOpenid;
    wx.setStorageSync(DEVICE_KEY, openid);  // 修复 Storage
    console.log('[Login] 从 globalData 恢复设备ID:', openid);
  }
  // 3. 两者都为空 → 真正首次使用：生成并持久化
  if (!openid || openid.length < 6) {
    openid = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
    wx.setStorageSync(DEVICE_KEY, openid);
    app.globalData._deviceOpenid = openid;
    console.log('[Login] 首次生成设备ID:', openid);
  }
  // 4. 确保 globalData 同步
  if (!app.globalData._deviceOpenid || app.globalData._deviceOpenid !== openid) {
    app.globalData._deviceOpenid = openid;
  }
  console.log('[Login] 当前设备ID:', openid);
  return openid;
}

Page({
  data: {
    testName: '',
    nickname: '',
    avatarUrl: '',
    logging: false,
    hasSession: false,
    lastNickname: '',
    loginMode: 'wechat',  // 'wechat' | 'quick'
    agreed: false         // 协议勾选
  },

  // ===== Tab 切换 =====
  switchMode(e) {
    this.setData({ loginMode: e.currentTarget.dataset.mode });
  },

  // ===== 协议勾选 =====
  toggAgreement() {
    this.setData({ agreed: !this.data.agreed });
  },

  onLoad() {
    // 确保设备 ID 已存在（不管有没有登录过，都要有）
    getDeviceOpenid();

    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo') || {};
    const token = app.globalData.token || wx.getStorageSync('token') || '';

    if (token && userInfo.nickname) {
      this.setData({
        hasSession: true,
        lastNickname: userInfo.nickname,
        nickname: userInfo.nickname,
        avatarUrl: userInfo.avatar || ''
      });
      app.globalData.token = token;
      app.globalData.userInfo = userInfo;
    } else {
      if (userInfo.nickname && userInfo.nickname !== '微信用户') {
        this.setData({ nickname: userInfo.nickname });
      }
      if (userInfo.avatar) {
        this.setData({ avatarUrl: userInfo.avatar });
      }
    }
  },

  // ======== 一键恢复会话 ========

  restoreSession() {
    if (this.data.logging) return;
    this.setData({ logging: true });
    wx.showLoading({ title: '恢复中...' });

    const token = app.globalData.token || wx.getStorageSync('token') || '';
    const userInfo = app.globalData.userInfo || wx.getStorageSync('userInfo') || {};

    get('/api/user/info').then(res => {
      wx.hideLoading();
      this.setData({ logging: false });
      if (res.code === 200) {
        wx.showToast({ title: '欢迎回来 🐾', icon: 'success' });
        setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 500);
      } else {
        this.setData({ hasSession: false });
        wx.showToast({ title: '会话过期，请重新登录', icon: 'none' });
      }
    }).catch(() => {
      wx.hideLoading();
      this.setData({ logging: false });
      if (token && userInfo.id) {
        app.globalData.token = token;
        app.globalData.userInfo = userInfo;
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', userInfo);
        wx.showToast({ title: '已离线恢复', icon: 'success' });
        setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 500);
      } else {
        this.setData({ hasSession: false });
      }
    });
  },

  // ======== 微信登录 ========

  onChooseAvatar(e) {
    this.setData({ avatarUrl: e.detail.avatarUrl });
  },

  onNickInput(e) {
    this.setData({ nickname: e.detail.value });
  },

  onNickFocus() {},

  wechatLogin() {
    if (this.data.logging) return;
    if (!this.data.agreed) {
      wx.showToast({ title: '请先勾选同意协议', icon: 'none' });
      return;
    }
    this.setData({ logging: true });

    wx.login({
      success: (loginRes) => {
        const code = loginRes.code;
        console.log('[Login] wx.login 成功, code:', code);
        const av = this.data.avatarUrl;
        if (av && (av.startsWith('http://tmp/') || av.startsWith('wxfile://'))) {
          this.uploadThenLogin(code);
        } else {
          this._doWechatLogin(code);
        }
      },
      fail: (err) => {
        console.log('[Login] wx.login 失败:', err);
        this.setData({ logging: false });
        this._doLoginWithoutCode();
      }
    });
  },

  uploadThenLogin(code) {
    wx.showLoading({ title: '上传头像...' });
    wx.uploadFile({
      url: app.globalData.baseURL + '/api/file/upload',
      filePath: this.data.avatarUrl,
      name: 'file',
      header: { 'Authorization': app.globalData.token || '' },
      success: (res) => {
        wx.hideLoading();
        try {
          const data = JSON.parse(res.data);
          if (data.code === 200 && data.data && data.data.url) {
            this.setData({ avatarUrl: data.data.url });
          }
        } catch (e) {}
        this._doWechatLogin(code);
      },
      fail: () => {
        wx.hideLoading();
        this._doWechatLogin(code);
      }
    });
  },

  _validAvatar(url) {
    if (!url) return '';
    if (url.startsWith('http://tmp/') || url.startsWith('wxfile://')) return '';
    return url;
  },

  // 有微信 code：同时发 code + 持久化 openid（code 优先，openid 兜底）
  _doWechatLogin(code) {
    const openid = getDeviceOpenid();
    const nickname = this.data.nickname.trim() || '';
    const avatar = this._validAvatar(this.data.avatarUrl);
    this.doLogin({ code, openid, nickname, avatar, gender: 0 });
  },

  // 无微信 code：只用持久化 openid
  _doLoginWithoutCode() {
    const openid = getDeviceOpenid();
    const nickname = this.data.nickname.trim() || '';
    const avatar = this._validAvatar(this.data.avatarUrl);
    this.doLogin({ openid, nickname, avatar, gender: 0 });
  },

  // ======== 快速登录（每次生成全新账号，不关联旧数据） ========

  onNameInput(e) {
    this.setData({ testName: e.detail.value });
  },

  testLogin() {
    if (!this.data.agreed) {
      wx.showToast({ title: '请先勾选同意协议', icon: 'none' });
      return;
    }
    // 快速登录：每次都生成全新临时 openid，不关联任何旧账号
    const openid = 'quick_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 8);
    const name = this.data.testName || this.data.nickname || '新用户';
    const avatar = this.data.avatarUrl || '/static/images/avatar.png';
    console.log('[Login] 快速登录, 全新 openid:', openid);
    this.doLogin({ openid, nickname: name, avatar, gender: 0 });
  },

  // ======== 切换账号 ========

  switchAccount() {
    wx.showModal({
      title: '切换账号',
      content: '切换后将使用新账号登录，原账号数据不会丢失。确定继续？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync(DEVICE_KEY);  // 清除设备 ID → 下次生成新的
          wx.removeStorageSync('token');
          wx.removeStorageSync('userInfo');
          wx.removeStorageSync('cart_cache');
          wx.removeStorageSync('cart_selected_ids');
          app.globalData.token = '';
          app.globalData.userInfo = null;
          this.setData({
            hasSession: false,
            nickname: '',
            avatarUrl: '',
            testName: '',
            lastNickname: ''
          });
          wx.showToast({ title: '已切换，请登录', icon: 'success' });
        }
      }
    });
  },

  // ======== 通用登录（唯一出口） ========

  doLogin(params) {
    console.log('[Login] 发送登录请求, openid:', params.openid, ', code:', params.code || '(无)');
    wx.showLoading({ title: '登录中...' });
    post('/api/user/wxLogin', params).then(res => {
      wx.hideLoading();
      this.setData({ logging: false });
      if (res.code === 200) {
        const token = res.data.token;
        const user = res.data.user;

        console.log('[Login] 登录成功, userId:', user.id, ', openid:', user.openid);

        app.globalData.token = token;
        app.globalData.userInfo = user;
        wx.setStorageSync('token', token);
        wx.setStorageSync('userInfo', user);

        wx.showToast({ title: '登录成功 🐾', icon: 'success' });
        setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 500);
      } else {
        wx.showToast({ title: res.msg || '登录失败', icon: 'none' });
      }
    }).catch(() => {
      wx.hideLoading();
      this.setData({ logging: false });
      const token = wx.getStorageSync('token');
      const userInfo = wx.getStorageSync('userInfo');
      if (token && userInfo && userInfo.id) {
        app.globalData.token = token;
        app.globalData.userInfo = userInfo;
        wx.showToast({ title: '后端未启动，已离线恢复', icon: 'none' });
        setTimeout(() => wx.switchTab({ url: '/pages/index/index' }), 500);
      } else {
        wx.showToast({ title: '网络异常，请稍后重试', icon: 'none' });
      }
    });
  }
});
