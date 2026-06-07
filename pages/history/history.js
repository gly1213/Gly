// pages/history/history.js
const { getHistory, removeHistory, clearHistory } = require('../../utils/storage.js');

function formatTime(ts) {
  const d = new Date(ts);
  const p = (n) => (n < 10 ? '0' + n : '' + n);
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

Page({
  data: {
    list: []
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const list = getHistory().map((item) => ({
      ...item,
      timeText: formatTime(item.time)
    }));
    this.setData({ list });
  },

  openDetail(e) {
    const { time } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/result/result?time=${time}` });
  },

  onDelete(e) {
    const { time } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除记录',
      content: '确定删除这条识别记录吗？',
      success: (res) => {
        if (res.confirm) {
          removeHistory(time);
          this.refresh();
        }
      }
    });
  },

  onClear() {
    wx.showModal({
      title: '清空历史',
      content: '确定清空全部识别记录吗？',
      success: (res) => {
        if (res.confirm) {
          clearHistory();
          this.refresh();
        }
      }
    });
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
