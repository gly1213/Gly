// pages/index/index.js
const app = getApp();
const { recognizeECG } = require('../../utils/api.js');
const { addHistory } = require('../../utils/storage.js');

Page({
  data: {
    imagePath: '',
    loading: false
  },

  // 选择或拍摄图片
  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['original', 'compressed'],
      success: (res) => {
        this.setData({ imagePath: res.tempFiles[0].tempFilePath });
      },
      fail: () => {
        // 用户取消时不提示
      }
    });
  },

  // 预览大图
  onPreview() {
    if (!this.data.imagePath) return;
    wx.previewImage({ urls: [this.data.imagePath] });
  },

  // 开始识别
  startRecognize() {
    const { imagePath, loading } = this.data;
    if (!imagePath || loading) return;

    this.setData({ loading: true });
    wx.showLoading({ title: '正在识别...', mask: true });

    recognizeECG(imagePath)
      .then((result) => {
        // 保存图片路径，写入历史并缓存最近结果
        result.image = imagePath;
        addHistory(result);
        app.globalData.lastResult = result;

        wx.hideLoading();
        this.setData({ loading: false });
        wx.navigateTo({ url: '/pages/result/result' });
      })
      .catch((err) => {
        wx.hideLoading();
        this.setData({ loading: false });
        wx.showModal({
          title: '识别失败',
          content: (err && err.message) || '请稍后重试',
          showCancel: false
        });
      });
  }
});
