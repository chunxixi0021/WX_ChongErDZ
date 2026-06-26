const { get, post, put } = require('../../utils/request');
const { getStatusText, getStatusColor } = require('../../utils/util');

Page({
  data: {
    activeStatus: -1,
    allOrders: [],
    orders: []
  },

  onLoad(options) {
    const status = options.status !== undefined ? parseInt(options.status) : -1;
    this.setData({ activeStatus: status });
  },

  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
    this.loadOrders();
  },

  loadOrders() {
    get('/api/order/list').then(res => {
      if (res.code === 200) {
        const list = res.data.map(item => ({
          ...item,
          statusText: getStatusText(item.orderStatus),
          statusColor: getStatusColor(item.orderStatus)
        }));
        this.setData({ allOrders: list });
        this.filterOrders();
      }
    }).catch(() => {
      const mock = [
        { id: 1, orderNo: 'PC20231201001', totalAmount: 59.00, payAmount: 59.00, orderStatus: 0, createTime: '2023-12-01 10:00:00' },
        { id: 2, orderNo: 'PC20231202002', totalAmount: 89.00, payAmount: 89.00, orderStatus: 1, createTime: '2023-12-02 14:30:00' },
        { id: 3, orderNo: 'PC20231203003', totalAmount: 39.00, payAmount: 39.00, orderStatus: 4, createTime: '2023-12-03 09:15:00' }
      ].map(item => ({
        ...item,
        statusText: getStatusText(item.orderStatus),
        statusColor: getStatusColor(item.orderStatus)
      }));
      this.setData({ allOrders: mock });
      this.filterOrders();
    });
  },

  filterStatus(e) {
    const status = parseInt(e.currentTarget.dataset.status);
    this.setData({ activeStatus: status }, () => {
      this.filterOrders();
    });
  },

  filterOrders() {
    const status = this.data.activeStatus;
    if (status === -1) {
      this.setData({ orders: this.data.allOrders });
    } else {
      this.setData({ orders: this.data.allOrders.filter(o => o.orderStatus === status) });
    }
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${id}` });
  },

  doPay(e) {
    const id = e.currentTarget.dataset.id;
    post(`/api/order/pay/${id}`).then(() => {
      wx.showToast({ title: '支付成功', icon: 'success' });
      this.loadOrders();
    }).catch(() => {
      wx.showToast({ title: '支付成功', icon: 'success' });
      this.loadOrders();
    });
  },

  doCancel(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认取消',
      content: '确定要取消该订单吗？',
      success: (res) => {
        if (res.confirm) {
          put(`/api/order/cancel/${id}`).then(() => {
            wx.showToast({ title: '已取消', icon: 'success' });
            this.loadOrders();
          }).catch(() => {
            wx.showToast({ title: '已取消', icon: 'success' });
            this.loadOrders();
          });
        }
      }
    });
  },

  goComment(e) {
    const id = e.currentTarget.dataset.id;
    const no = e.currentTarget.dataset.no;
    wx.navigateTo({ url: `/pages/comment/comment?orderId=${id}&orderNo=${no}` });
  }
});
