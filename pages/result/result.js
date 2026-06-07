// pages/result/result.js
const app = getApp();

const LEVEL_TEXT = {
  normal: '未见明显异常',
  warning: '需关注',
  danger: '建议就医'
};

Page({
  data: {
    result: null,
    levelText: '',
    confidencePercent: 0
  },

  onLoad(options) {
    // 支持从历史页带 time 参数进入，否则用最近一次结果
    let result = app.globalData.lastResult;
    if (options && options.time) {
      const list = wx.getStorageSync('ecg_history') || [];
      const found = list.find((item) => String(item.time) === String(options.time));
      if (found) result = found;
    }

    if (result) {
      this.setData({
        result,
        levelText: LEVEL_TEXT[result.level] || '未见明显异常',
        confidencePercent: Math.round((result.confidence || 0) * 100)
      });
    }
  },

  onPreview() {
    if (this.data.result && this.data.result.image) {
      wx.previewImage({ urls: [this.data.result.image] });
    }
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  goHistory() {
    wx.switchTab({ url: '/pages/history/history' });
  }
});
