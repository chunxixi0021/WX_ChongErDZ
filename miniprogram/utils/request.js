const app = getApp();
const baseURL = app.globalData.baseURL;

/**
 * 修正图片 URL：将后端相对路径和 localhost 替换为当前 baseURL
 * 解决真机调试时无法显示 localhost 图片的问题
 */
function fixImageUrl(url) {
  if (!url || typeof url !== 'string') return url;
  // 小程序本地文件（/static/...）→ 不修改
  if (url.startsWith('/static/') || url.startsWith('/images/')) {
    return url;
  }
  // 后端上传的相对路径（/uploads/...）→ 拼上 baseURL
  if (url.startsWith('/uploads/')) {
    return baseURL + url;
  }
  // 任何 HTTP 地址，只要包含 /uploads/，统一用当前 baseURL 重新拼接
  // 解决：换 WiFi 后数据库中旧 IP 地址的图片无法加载
  if ((url.startsWith('http://') || url.startsWith('https://')) && url.includes('/uploads/')) {
    var pathStart = url.indexOf('/uploads/');
    return baseURL + url.substring(pathStart);
  }
  // 把 localhost / 127.0.0.1 替换为当前 baseURL 的 host
  if (url.includes('localhost') || url.includes('127.0.0.1')) {
    return url.replace(/https?:\/\/(localhost|127\.0\.0\.1):\d+/g, baseURL);
  }
  return url;
}

/**
 * 递归遍历对象/数组，修正所有图片 URL 字段
 */
function fixImageUrls(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => fixImageUrls(item));
  }
  const result = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const val = obj[key];
      // image / avatar / url 结尾的字段都可能是图片
      if (typeof val === 'string' && (key.endsWith('Url') || key === 'image' || key === 'avatar' || key === 'outlineImage' || key === 'previewImage' || key === 'src' || key === 'url')) {
        result[key] = fixImageUrl(val);
      } else if (typeof val === 'string' && (val.startsWith('/uploads/') || val.includes('localhost') || val.includes('127.0.0.1'))) {
        // 任何字符串值，如果包含本地地址，都修正
        result[key] = fixImageUrl(val);
      } else if (typeof val === 'object') {
        result[key] = fixImageUrls(val);
      } else {
        result[key] = val;
      }
    }
  }
  return result;
}

function request(options) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: baseURL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': app.globalData.token || ''
      },
      success: (res) => {
        if (res.statusCode === 200) {
          if (res.data.code === 200) {
            // 自动修正返回数据中的所有图片 URL
            if (res.data.data) {
              res.data.data = fixImageUrls(res.data.data);
            }
            resolve(res.data);
          } else if (res.data.code === 401) {
            app.globalData.token = '';
            app.globalData.userInfo = null;
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            wx.showToast({ title: '请先登录', icon: 'none' });
            wx.navigateTo({ url: '/pages/login/login' });
            reject(res.data);
          } else {
            wx.showToast({ title: res.data.msg || '请求失败', icon: 'none' });
            reject(res.data);
          }
        } else {
          wx.showToast({ title: '网络错误', icon: 'none' });
          reject(res);
        }
      },
      fail: (err) => {
        wx.showToast({ title: '网络请求失败', icon: 'none' });
        reject(err);
      }
    });
  });
}

module.exports = {
  get: (url, data) => request({ url, data, method: 'GET' }),
  post: (url, data) => request({ url, data, method: 'POST' }),
  put: (url, data) => request({ url, data, method: 'PUT' }),
  del: (url, data) => request({ url, data, method: 'DELETE' }),
  fixImageUrl
};
