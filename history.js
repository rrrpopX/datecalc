/**
 * 历史记录通用模块
 * 用 localStorage 保存计算记录，每个页面独立存储
 */

const HISTORY_MAX = 20; // 最多保存20条

/**
 * 保存一条历史记录
 * @param {string} pageKey - 页面标识（如 'between' 'contract'）
 * @param {string} title - 记录标题（如 "7月30日 → 8月29日"）
 * @param {string} result - 计算结果摘要
 */
function saveHistory(pageKey, title, result) {
  const key = 'datecalc_history_' + pageKey;
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem(key) || '[]');
  } catch(e) { list = []; }

  // 去重：如果标题相同就不重复保存
  if (list.length > 0 && list[0].title === title) return;

  list.unshift({
    title: title,
    result: result,
    time: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  });

  if (list.length > HISTORY_MAX) list = list.slice(0, HISTORY_MAX);
  localStorage.setItem(key, JSON.stringify(list));
}

/**
 * 读取历史记录
 * @param {string} pageKey
 * @returns {Array}
 */
function getHistory(pageKey) {
  try {
    return JSON.parse(localStorage.getItem('datecalc_history_' + pageKey) || '[]');
  } catch(e) {
    return [];
  }
}

/**
 * 清空历史记录
 * @param {string} pageKey
 */
function clearHistory(pageKey) {
  localStorage.removeItem('datecalc_history_' + pageKey);
  renderHistory(pageKey);
}

/**
 * 渲染历史记录到页面
 * @param {string} pageKey
 */
function renderHistory(pageKey) {
  const container = document.getElementById('history-list');
  if (!container) return;

  const list = getHistory(pageKey);
  if (list.length === 0) {
    container.innerHTML = '<li style="color:var(--text-muted);font-size:.9rem">暂无历史记录</li>';
    return;
  }

  container.innerHTML = list.map(item =>
    `<li style="padding:10px 0;border-bottom:1px solid #E0E7FF;list-style:none">
      <div style="font-weight:600;color:var(--blue-dark)">${item.title}</div>
      <div style="font-size:.85rem;color:var(--text-muted);margin-top:2px">${item.result}</div>
      <div style="font-size:.75rem;color:#94a3b8;margin-top:2px">${item.time}</div>
    </li>`
  ).join('');

  // 加清空按钮
  container.innerHTML += `
    <li style="list-style:none;text-align:right;margin-top:8px">
      <button onclick="clearHistory('${pageKey}')" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:.8rem;text-decoration:underline">清空历史</button>
    </li>`;
}
