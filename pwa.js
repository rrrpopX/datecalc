// ============================================================
// 日期计算器 PWA 脚本
// 功能1：注册 Service Worker（离线缓存）
// 功能2：手机版底部 Tab 栏注入（<768px 自动显示）
// ============================================================

(function () {
  'use strict';

  // ====== 1. 注册 Service Worker ======
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./service-worker.js')
        .then(function (reg) {
          console.log('[PWA] Service Worker 注册成功');
        })
        .catch(function (err) {
          console.log('[PWA] Service Worker 注册失败:', err);
        });
    });
  }

  // ====== 2. 手机版底部 Tab 栏注入 ======
  // 5个常用入口，对应手机最常用的功能
  var tabs = [
    { href: 'index.html',      icon: '🏠', label: '首页' },
    { href: 'between.html',    icon: '📊', label: '间隔' },
    { href: 'add.html',        icon: '➕', label: '加减' },
    { href: 'contract.html',   icon: '📋', label: '工期' },
    { href: 'retire.html',     icon: '🏁', label: '退休' }
  ];

  // 获取当前页面文件名
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';

  // 构建 Tab 栏 HTML
  var tabbarHtml = '<nav class="mobile-tabbar">';
  tabs.forEach(function (tab) {
    var isActive = currentPage === tab.href;
    tabbarHtml += '<a href="' + tab.href + '"' + (isActive ? ' class="active"' : '') + '>' +
      '<span class="tab-icon">' + tab.icon + '</span>' +
      '<span>' + tab.label + '</span>' +
    '</a>';
  });
  tabbarHtml += '</nav>';

  // 插入到 body 末尾
  function injectTabbar() {
    if (document.querySelector('.mobile-tabbar')) return;
    document.body.insertAdjacentHTML('beforeend', tabbarHtml);
  }

  // 页面加载完成后注入
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectTabbar);
  } else {
    injectTabbar();
  }
})();
