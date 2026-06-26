const { get, post } = require('../../utils/request');
const { prefetchImages } = require('../../utils/image-loader');

Page({
  data: {
    cartIds: '',
    totalPrice: 0,
    carts: [],
    pets: [],
    petNames: [],
    petIndex: 0,
    selectedPet: {},
    receiver: { name: '', phone: '', address: '' },
    remark: ''
  },

  onLoad(options) {
    this.setData({
      cartIds: options.cartIds || '',
      totalPrice: options.total || 0
    });
    this.loadPets();
    this.loadCartDetail();
  },

  loadPets() {
    get('/api/pet/list').then(res => {
      if (res.code === 200) {
        const pets = res.data || [];
        const selectedPet = pets.length > 0 ? pets[0] : {};
        this.setData({
          pets: pets,
          petNames: pets.map(p => p.name),
          selectedPet: selectedPet
        });
      }
    }).catch(() => {
      const pets = [{ id: 1, name: '旺财' }, { id: 2, name: '咪咪' }];
      this.setData({
        pets: pets,
        petNames: pets.map(p => p.name),
        selectedPet: pets[0]
      });
    });
  },

  loadCartDetail() {
    get('/api/cart/list').then(res => {
      if (res.code === 200) {
        // 预加载图片到本地
        prefetchImages(res.data).then(data => this.setData({ carts: data }));
      }
    }).catch(() => {
      this.setData({
        carts: [{ id: 1, styleId: 1, customText: '旺财', quantity: 1, totalPrice: 59.00 }]
      });
    });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`receiver.${field}`]: e.detail.value });
  },

  onPetChange(e) {
    const index = parseInt(e.detail.value);
    const pet = this.data.pets[index];
    if (!pet) return;
    this.setData({
      petIndex: index,
      selectedPet: pet
    });
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  submitOrder() {
    const { receiver, selectedPet, cartIds, remark } = this.data;
    if (!receiver.name || !receiver.phone || !receiver.address) {
      wx.showToast({ title: '请填写完整收货信息', icon: 'none' });
      return;
    }
    if (!selectedPet || !selectedPet.id) {
      wx.showToast({ title: '请选择宠物', icon: 'none' });
      return;
    }

    const ids = cartIds.split(',').map(Number);
    post('/api/order/create', {
      cartIds: ids,
      petId: selectedPet.id,
      receiverName: receiver.name,
      receiverPhone: receiver.phone,
      receiverAddress: receiver.address,
      remark: remark
    }).then(res => {
      if (res.code === 200) {
        wx.showModal({
          title: '订单提交成功',
          content: '是否立即支付？',
          success: (r) => {
            if (r.confirm && res.data && res.data.id) {
              this.payOrder(res.data.id);
            } else {
              wx.switchTab({ url: '/pages/order-list/order-list' });
            }
          }
        });
      }
    }).catch(() => {
      wx.showToast({ title: '提交失败，请先登录', icon: 'none' });
    });
  },

  payOrder(orderId) {
    post(`/api/order/pay/${orderId}`).then(() => {
      wx.showToast({ title: '支付成功', icon: 'success' });
      wx.switchTab({ url: '/pages/order-list/order-list' });
    }).catch(() => {
      wx.showToast({ title: '支付失败', icon: 'none' });
    });
  }
});
