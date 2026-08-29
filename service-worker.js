// ============================================================
// 日期计算器 PWA Service Worker
// 功能：离线缓存核心页面，手机断网也能用
// ============================================================

const CACHE_NAME = 'datecalc-v1-20260829';
const CORE_ASSETS = [
  './',
  './index.html',
  './between.html',
  './add.html',
  './age.html',
  './weekday.html',
  './contract.html',
  './retire.html',
  './countdown.html',
  './solar.html',
  './tax.html',
  './style.css',
  './lunar.js',
  './holidays.js',
  './history.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// 安装：预缓存核心文件
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS).catch((err) => {
        // 单个文件失败不影响整体安装
        console.log('[SW] 部分文件缓存失败，继续:', err);
      });
    })
  );
  self.skipWaiting();
});

// 激活：清理旧缓存
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

// 拦截请求：缓存优先，网络兜底
self.addEventListener('fetch', (event) => {
  // 只处理 GET 请求
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      // 有缓存先用缓存（秒开）
      if (cached) {
        // 后台静默更新
        fetch(event.request).then((res) => {
          if (res && res.status === 200) {
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, res);
            });
          }
        }).catch(() => {});
        return cached;
      }
      // 无缓存走网络
      return fetch(event.request).then((res) => {
        // 成功的 GET 请求缓存起来
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, clone);
          });
        }
        return res;
      }).catch(() => {
        // 网络也失败，离线提示
        return caches.match('./index.html');
      });
    })
  );
});
