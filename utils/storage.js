// utils/storage.js —— 识别历史本地存储
const KEY = 'ecg_history';
const MAX = 50; // 最多保留条数

function getHistory() {
  return wx.getStorageSync(KEY) || [];
}

function addHistory(record) {
  const list = getHistory();
  list.unshift(record);
  const trimmed = list.slice(0, MAX);
  wx.setStorageSync(KEY, trimmed);
  return trimmed;
}

function removeHistory(time) {
  const list = getHistory().filter((item) => item.time !== time);
  wx.setStorageSync(KEY, list);
  return list;
}

function clearHistory() {
  wx.removeStorageSync(KEY);
  return [];
}

module.exports = {
  getHistory,
  addHistory,
  removeHistory,
  clearHistory
};
