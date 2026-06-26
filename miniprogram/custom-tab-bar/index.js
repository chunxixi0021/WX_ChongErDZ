Component({
  data: {
    selected: 0,
    bottomPx: 20   // 默认底部偏移 px
  },

  lifetimes: {
    attached() {
      const sys = wx.getSystemInfoSync();
      const platform = sys.platform;
      const windowHeight = sys.windowHeight;
      const screenHeight = sys.screenHeight;

      let extraBottom = 0;

      if (platform === 'android') {
        // Android 系统导航栏高度 = 屏幕高度 - 窗口高度 - 状态栏高度
        const androidNavBar = screenHeight - windowHeight - (sys.statusBarHeight || 0);
        if (androidNavBar > 24) {
          extraBottom = androidNavBar;
        }
      }

      if (platform === 'ios') {
        // iOS 刘海屏 safe-area
        const safeArea = sys.safeArea || {};
        const iosSafe = screenHeight - safeArea.bottom;
        if (iosSafe > 0) {
          extraBottom = iosSafe;
        }
      }

      // 最终底部偏移 = 基础 20px + 额外偏移
      const bottomPx = 20 + (extraBottom > 0 ? extraBottom : 0);
      this.setData({ bottomPx });
    }
  },

  methods: {
    switchTab(e) {
      const path = e.currentTarget.dataset.path;
      wx.switchTab({ url: path });
    }
  }
});