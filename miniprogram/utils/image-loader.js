/**
 * 图片加载器 — 用 wx.downloadFile 下载 HTTP 图片到本地临时目录
 * 绕过 Android WebView 对 HTTP 明文图片的拦截
 */

const app = getApp();

/**
 * 下载单张图片，返回本地临时路径
 * HTTP 图片会被下载到本地，非 HTTP（本地/static/）直接返回原路径
 */
function download(url) {
  if (!url) return Promise.resolve('');
  // 本地文件不需要下载
  if (url.startsWith('/static/') || url.startsWith('/images/')) {
    return Promise.resolve(url);
  }
  // 只下载 HTTP 图片
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return Promise.resolve(url);
  }

  return new Promise((resolve) => {
    wx.downloadFile({
      url: url,
      success: (res) => {
        if (res.statusCode === 200 && res.tempFilePath) {
          resolve(res.tempFilePath);
        } else {
          // 下载失败回退到原 URL
          resolve(url);
        }
      },
      fail: () => {
        // 下载失败回退到原 URL
        resolve(url);
      }
    });
  });
}

/**
 * 批量下载图片
 * urls: ['http://...', '/static/...', null, ...]
 * 返回与输入等长的本地路径数组
 */
function downloadAll(urls) {
  if (!urls || urls.length === 0) return Promise.resolve([]);
  return Promise.all(urls.map(u => download(u)));
}

/**
 * 处理数据对象中的图片字段，将所有 HTTP 图片下载为本地路径
 * data 可以是对象或数组，会深度遍历
 */
function prefetchImages(data) {
  if (!data || typeof data !== 'object') return Promise.resolve(data);

  // 收集所有需要下载的图片 URL
  const tasks = [];
  const pointers = []; // 记录需要替换的位置

  function collect(obj, setter) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      obj.forEach((item, i) => collect(item, (v) => { obj[i] = v; }));
      return;
    }
    for (const key in obj) {
      if (!obj.hasOwnProperty(key)) continue;
      const val = obj[key];
      if (typeof val === 'string' && (
        key === 'image' || key === 'avatar' || key === 'outlineImage' ||
        key === 'previewImage' || key === 'styleImage' || key.endsWith('Url') ||
        key === 'src' || key === 'url'
      )) {
        if (val.startsWith('http://') || val.startsWith('https://')) {
          const idx = tasks.length;
          tasks.push(download(val));
          pointers.push({ obj, key, idx });
        }
      } else if (typeof val === 'string' && (
        val.startsWith('http://') || val.startsWith('https://')
      ) && (val.includes('/uploads/') || val.includes('/images/'))) {
        const idx = tasks.length;
        tasks.push(download(val));
        pointers.push({ obj, key, idx });
      } else if (typeof val === 'object') {
        collect(val, (v) => { obj[key] = v; });
      }
    }
  }

  collect(data, () => {});

  if (tasks.length === 0) return Promise.resolve(data);

  return Promise.all(tasks).then(results => {
    pointers.forEach(({ obj, key, idx }) => {
      obj[key] = results[idx];
    });
    return data;
  });
}

module.exports = {
  download,
  downloadAll,
  prefetchImages
};
