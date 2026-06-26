function formatTime(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  const minute = date.getMinutes();
  const second = date.getSeconds();
  return [year, month, day].map(formatNumber).join('-') + ' ' + [hour, minute, second].map(formatNumber).join(':');
}

function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  return [year, month, day].map(formatNumber).join('-');
}

function formatNumber(n) {
  n = n.toString();
  return n[1] ? n : '0' + n;
}

function getStatusText(status) {
  const map = {
    0: '待支付',
    1: '设计中',
    2: '生产中',
    3: '已发货',
    4: '已完成',
    5: '已取消'
  };
  return map[status] || '未知';
}

function getStatusColor(status) {
  const map = {
    0: '#FF6B6B',
    1: '#4ECDC4',
    2: '#45B7D1',
    3: '#96CEB4',
    4: '#999999',
    5: '#cccccc'
  };
  return map[status] || '#999999';
}

module.exports = {
  formatTime,
  formatDate,
  getStatusText,
  getStatusColor
};
