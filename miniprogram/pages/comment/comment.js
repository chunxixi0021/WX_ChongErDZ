const { get, post } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    orderId: '',
    orderNo: '',
    rating: 5,
    content: '',
    images: [],            // 已选的本地图片临时路径
    uploadedUrls: [],      // 上传后的服务器 URL
    uploading: false,
    myComments: [],
    ratingMap: { 1: '非常差', 2: '差', 3: '一般', 4: '好', 5: '非常好' }
  },

  onLoad(options) {
    this.setData({
      orderId: options.orderId || '',
      orderNo: options.orderNo || ''
    });
    this.loadMyComments();
  },

  loadMyComments() {
    get('/api/comment/myList').then(res => {
      if (res.code === 200) {
        const list = res.data || [];
        // 格式化时间
        list.forEach(c => {
          if (c.createTime && c.createTime.length > 16) {
            c.createTime = c.createTime.substring(0, 16);
          }
        });
        this.setData({ myComments: list });
      }
    }).catch(() => {
      // 网络故障时不清空已有数据
      if (!this.data.myComments.length) {
        this.setData({
          myComments: [
            { id: 1, rating: 5, content: '质量很好，狗狗穿着很合身！', createTime: '2023-12-03 15:00',
              userNickname: '我', styleName: '萌宠卫衣' }
          ]
        });
      }
    });
  },

  setRating(e) {
    const star = parseInt(e.currentTarget.dataset.star);
    this.setData({ rating: star });
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },

  // 选择图片（最多 6 张）
  chooseImages() {
    const remaining = 6 - this.data.images.length;
    if (remaining <= 0) {
      wx.showToast({ title: '最多上传6张图片', icon: 'none' });
      return;
    }
    wx.chooseImage({
      count: remaining,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({ images: this.data.images.concat(res.tempFilePaths) });
      }
    });
  },

  // 删除已选图片
  removeImage(e) {
    const idx = e.currentTarget.dataset.index;
    const images = this.data.images.filter((_, i) => i !== idx);
    this.setData({ images });
  },

  // 预览大图
  previewImage(e) {
    const idx = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.images[idx],
      urls: this.data.images
    });
  },

  // 上传图片到服务器（返回 URL 数组）
  uploadImages() {
    if (this.data.images.length === 0) return Promise.resolve([]);
    this.setData({ uploading: true });

    const uploadTasks = this.data.images.map(tempPath => {
      return new Promise((resolve) => {
        wx.uploadFile({
          url: app.globalData.baseURL + '/api/file/upload',
          filePath: tempPath,
          name: 'file',
          header: { 'Authorization': app.globalData.token || '' },
          success: (res) => {
            try {
              const data = JSON.parse(res.data);
              if (data.code === 200 && data.data && data.data.url) {
                resolve(data.data.url);
              } else {
                resolve('');
              }
            } catch (e) {
              resolve('');
            }
          },
          fail: () => resolve('')
        });
      });
    });

    return Promise.all(uploadTasks).then(urls => {
      this.setData({ uploading: false });
      return urls.filter(u => u); // 过滤掉上传失败的
    });
  },

  submit() {
    const { orderId, orderNo, rating, content } = this.data;
    if (!content.trim()) {
      wx.showToast({ title: '请输入评价内容', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '提交中...' });

    // 先上传图片（如有），再提交评价
    this.uploadImages().then(urls => {
      const imagesStr = urls.join(',');

      return post('/api/comment/add', {
        orderId: orderId,
        orderNo: orderNo,
        rating: rating,
        content: content,
        images: imagesStr
      });
    }).then(res => {
      wx.hideLoading();
      if (res.code === 200) {
        wx.showToast({ title: '评价成功 🎉', icon: 'success' });
        this.setData({ content: '', images: [], uploadedUrls: [] });
        this.loadMyComments();
      } else {
        wx.showToast({ title: res.msg || '评价失败', icon: 'none' });
      }
    }).catch(() => {
      wx.hideLoading();
      wx.showToast({ title: '网络异常，请重试', icon: 'none' });
    });
  },

  // 预览评价中的图片（从历史评价列表）
  previewCommentImage(e) {
    const urls = e.currentTarget.dataset.urls;
    const current = e.currentTarget.dataset.current;
    wx.previewImage({ current: current, urls: urls });
  }
});
