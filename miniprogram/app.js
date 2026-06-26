App({
  globalData: {
    userInfo: null,
    token: null,
    // 后端 API 基础地址 —— 手机和电脑连接同一 WiFi 时，改为电脑的局域网 IP
    // 查看电脑 IP：在电脑上运行命令 ipconfig，找到「IPv4 地址」（如 192.168.x.x）
    // 确保手机和电脑在同一网段（连接同一个 WiFi 路由器）
    baseURL: 'http://172.19.88.42:8088'
  },

  /** 修正图片 URL：相对路径补全，任意旧地址替换为当前 baseURL */
  fixImageUrl(url) {
    if (!url || typeof url !== 'string') return url;
    // 小程序本地文件 → 不修改
    if (url.startsWith('/static/') || url.startsWith('/images/')) {
      return url;
    }
    // 后端上传文件（相对路径）→ 拼上 baseURL
    if (url.startsWith('/uploads/')) {
      return this.globalData.baseURL + url;
    }
    // 任何 HTTP 地址，只要包含 /uploads/，统一用当前 baseURL 重新拼接
    // 解决：换 WiFi 后数据库中旧 IP 地址的图片无法加载
    if ((url.startsWith('http://') || url.startsWith('https://')) && url.includes('/uploads/')) {
      var pathStart = url.indexOf('/uploads/');
      return this.globalData.baseURL + url.substring(pathStart);
    }
    // 把 localhost / 127.0.0.1 替换为 baseURL（兜底）
    if (url.includes('localhost') || url.includes('127.0.0.1')) {
      return url.replace(/https?:\/\/(localhost|127\.0\.0\.1):\d+/g, this.globalData.baseURL);
    }
    return url;
  },

  onLaunch() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    // 清除旧的 mock token，确保使用真实登录
    if (token && token.startsWith('mock_')) {
      wx.removeStorageSync('token');
      wx.removeStorageSync('userInfo');
    } else if (token) {
      // 修正缓存中的头像 URL
      if (userInfo && userInfo.avatar) {
        userInfo.avatar = this.fixImageUrl(userInfo.avatar);
      }
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    }
    // 初始化设备持久化 ID：从 Storage 恢复到 globalData，防止会话内 ID 丢失
    var deviceOpenid = wx.getStorageSync('_device_openid');
    if (deviceOpenid && deviceOpenid.length >= 6) {
      this.globalData._deviceOpenid = deviceOpenid;
    }
  }
});
