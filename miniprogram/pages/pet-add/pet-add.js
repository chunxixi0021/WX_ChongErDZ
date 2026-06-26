const { get, post, put } = require('../../utils/request');
const app = getApp();

Page({
  data: {
    isEdit: false,
    typeList: ['猫', '狗', '其他'],
    typeIndex: 0,
    form: {
      name: '',
      type: '',
      breed: '',
      gender: 0,
      avatar: '',
      weight: '',
      neckSize: '',
      chestSize: '',
      backLength: ''
    }
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true });
      this.loadPet(options.id);
    }
  },

  loadPet(id) {
    get(`/api/pet/detail/${id}`).then(res => {
      if (res.code === 200) {
        const pet = res.data;
        const typeIndex = this.data.typeList.indexOf(pet.type);
        this.setData({
          form: {
            id: pet.id,
            name: pet.name,
            type: pet.type,
            breed: pet.breed,
            gender: pet.gender,
            avatar: pet.avatar || '',
            weight: pet.weight,
            neckSize: pet.neckSize,
            chestSize: pet.chestSize,
            backLength: pet.backLength
          },
          typeIndex: typeIndex >= 0 ? typeIndex : 0
        });
      }
    });
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`form.${field}`]: e.detail.value });
  },

  onTypeChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      typeIndex: index,
      'form.type': this.data.typeList[index]
    });
  },

  onGenderChange(e) {
    this.setData({ 'form.gender': parseInt(e.detail.value) });
  },

  chooseAvatar() {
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
          header: {
            'Authorization': app.globalData.token || ''
          },
          success: (uploadRes) => {
            wx.hideLoading();
            const data = JSON.parse(uploadRes.data);
            if (data.code === 200 && data.data && data.data.url) {
              this.setData({ 'form.avatar': data.data.url });
              wx.showToast({ title: '头像上传成功', icon: 'success' });
            } else {
              // 上传失败，用临时路径
              this.setData({ 'form.avatar': tempPath });
            }
          },
          fail: () => {
            wx.hideLoading();
            // 网络失败，用临时路径
            this.setData({ 'form.avatar': tempPath });
          }
        });
      }
    });
  },

  submit() {
    const form = this.data.form;
    if (!form.name) {
      wx.showToast({ title: '请输入宠物名称', icon: 'none' });
      return;
    }

    const api = this.data.isEdit ? put('/api/pet/update', form) : post('/api/pet/add', form);
    api.then(res => {
      if (res.code === 200) {
        wx.showToast({ title: this.data.isEdit ? '修改成功' : '添加成功', icon: 'success' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1000);
      }
    }).catch(() => {
      wx.showToast({ title: '提交失败，请先登录', icon: 'none' });
    });
  }
});
