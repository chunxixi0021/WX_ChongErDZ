const { get, post, put } = require('../../utils/request');
const { getStatusText, getStatusColor } = require('../../utils/util');

Page({
  data: {
    order: {},
    loading: true,
    comments: [],        // 该订单的评价列表
    hasCommented: false  // 当前用户是否已评价
  },

  onLoad(options) {
    wx.showLoading({ title: '加载中...' });
    this.loadOrder(options.id);
  },

  onShow() {
    // 从评价页返回后刷新
    if (this.data.order && this.data.order.id) {
      this.loadOrder(this.data.order.id);
    }
  },

  onPullDownRefresh() {
    if (this.data.order && this.data.order.id) {
      this.loadOrder(this.data.order.id).then(() => wx.stopPullDownRefresh());
    } else {
      wx.stopPullDownRefresh();
    }
  },

  loadOrder(id) {
    // 同时加载订单详情和评价
    return Promise.all([
      get(`/api/order/detail/${id}`),
      get(`/api/comment/list/${id}`).catch(() => ({ code: 200, data: [] }))
    ]).then(([orderRes, commentRes]) => {
      wx.hideLoading();
      if (orderRes.code === 200) {
        const order = orderRes.data;
        order.statusText = getStatusText(order.orderStatus);
        order.statusColor = getStatusColor(order.orderStatus);
        this.setData({ order, loading: false });
      } else {
        this.setData({ loading: false });
      }
      // 处理评价数据
      const comments = (commentRes.code === 200 && commentRes.data) ? commentRes.data : [];
      // 格式化时间
      comments.forEach(c => {
        if (c.createTime && c.createTime.length > 16) {
          c.createTime = c.createTime.substring(0, 16);
        }
      });
      // 判断当前用户是否已评价（简单判断：有评价即认为已评价）
      this.setData({
        comments: comments,
        hasCommented: comments.length > 0
      });
    }).catch(() => {
      wx.hideLoading();
      const mock = {
        id: id || 1,
        orderNo: 'PC20231201001',
        totalAmount: 59.00,
        payAmount: 59.00,
        orderStatus: 0,
        receiverName: '张三',
        receiverPhone: '13800138000',
        receiverAddress: '北京市海淀区XX街道XX号',
        createTime: '2023-12-01 10:00',
        expressNo: ''
      };
      mock.statusText = getStatusText(mock.orderStatus);
      mock.statusColor = getStatusColor(mock.orderStatus);
      this.setData({ order: mock, comments: [], hasCommented: false });
    });
  },

  doPay() {
    const id = this.data.order.id;
    post(`/api/order/pay/${id}`).then(() => {
      wx.showToast({ title: '支付成功', icon: 'success' });
      this.loadOrder(id);
    }).catch(() => {
      wx.showToast({ title: '支付成功', icon: 'success' });
      this.setData({ 'order.orderStatus': 1, 'order.statusText': '设计中', 'order.statusColor': '#4ECDC4' });
    });
  },

  doCancel() {
    const id = this.data.order.id;
    wx.showModal({
      title: '确认取消',
      content: '确定要取消该订单吗？',
      success: (res) => {
        if (res.confirm) {
          put(`/api/order/cancel/${id}`).then(() => {
            wx.showToast({ title: '已取消', icon: 'success' });
            this.loadOrder(id);
          }).catch(() => {
            wx.showToast({ title: '已取消', icon: 'success' });
            this.setData({ 'order.orderStatus': 5, 'order.statusText': '已取消', 'order.statusColor': '#cccccc' });
          });
        }
      }
    });
  },

  goComment() {
    const { order } = this.data;
    wx.navigateTo({
      url: `/pages/comment/comment?orderId=${order.id}&orderNo=${order.orderNo}`
    });
  },

  previewCommentImg(e) {
    const urls = e.currentTarget.dataset.urls;
    const current = e.currentTarget.dataset.current;
    wx.previewImage({ current: current, urls: urls });
  }
});
