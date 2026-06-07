// app.js
App({
  onLaunch() {
    // 读取本地缓存的识别历史，供全局使用
    const history = wx.getStorageSync('ecg_history') || [];
    this.globalData.history = history;
  },

  globalData: {
    // 本次会话内的历史记录缓存（与本地存储同步）
    history: [],
    // 最近一次识别结果，用于结果页展示
    lastResult: null
  }
});
