// U-Points service worker
// 简单的"离线优先"缓存：把 index.html 本体缓存下来，
// 这样即使没有网络，重新打开 PWA 也能正常显示（数据仍在 localStorage 里，不受影响）。
//
// v3.13.71 更新：打卡项改成"打卡加分、未打卡每天24点自动扣分"，每项可选加减分/只打卡，设置放进打卡项编辑页，未打卡扣分纳入每日规则的自动/手动（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.70 更新：所有输入框点开即全选，点开表单/浮窗自动聚焦并弹出键盘（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.69 更新："调整初始积分"改成直接把当前积分改为输入值（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.68 更新：每日打卡改成"每打卡一项加分、全勤后每项再叠加"，取消原来的全勤一次性自动加分（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.67 更新：全局各页面支持右划返回上一步（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.66 更新：自定义食物管理列表支持勾选/全选批量删除；营养达标各项左划出现「改标准 / 删除」，已删除的项目可恢复（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.65 更新：健康页三餐新增「快捷录入」（直接填热量和碳水/蛋白质/脂肪，不换算数量）（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.64 更新：三条每日规则（营养达标结算、积分自动还款、前一天没三餐记录扣分）统一做成设置里的「自动 / 手动」，
// 手动的日期进「待处理」清单由家长逐天确认或跳过（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.63 更新：自动还款的额度改成"这一天结束时的总积分×比例"（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.62 更新：按「同域名多 App 存储隔离检查清单」修复——activate 里原来是"删掉所有不是当前版本的缓存"，
// 会把同一个域名下其它 App（食法典、书录、植物志）的缓存一起删掉；现在只清理自己的 u-points-cache- 开头的旧版本缓存，
// 读缓存时也只在自己的缓存里找。另外 index.html 里新增浮动分数输入框、主数据改存 IndexedDB（逻辑都在 index.html 里）。
//
// v3.13.61 更新：每日结算改成统一流水线 + 认领防重，标记单独存 dailyState（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.60 更新：每日规则等数据和服务器对齐之后才运行、误扣自愈、扣分/还款记录统一记 00:00（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.59 更新：自动还款换不成整数分钱的零头改为累积到第二天一起算（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.58 更新：修复自动还款时扣的积分比换到的钱多的问题（积分精度提到 0.01，换算改成先算整数分钱）（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.57 更新：新增营养达标每日 24 点自动结算（设置里可选自动/手动）；文字输入框声明 autocomplete=off（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.56 更新：新增阶梯翻倍减分项「成长期已满、减分降级」的提醒弹窗（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.55 更新：积分页三处界面调整（调整初始积分按钮居中、「全部积分项」改「打卡项」、预警阈值键样式统一）（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.54 更新：积分页改版（卡片左右分栏、加减分规则列表搬到新列表页）、头像和规则图标改为输入法自由输入 emoji（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.53 更新：全局排查并统一按"就近操作"重做交互（选中反馈、运动时长弹窗、奖励/惩罚/优惠整页表单、
// 食物目标两步、返回恢复滚动位置）（逻辑都在 index.html 里，这里只升缓存版本号）。
//
// v3.13.52 更新：新增营养达标里的「食物目标」；前一天没记录扣分改成必须有三餐记录（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.51 更新：新增全局规则（前一天没有任何三餐/运动记录，次日扣 1 分）、营养达标设置界面改成每项一行（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.50 更新：自动还款改成按结算日的限时优惠汇率换算，设置入口挪到「调整平时汇率」下面（逻辑都在
// index.html 里，这里只升缓存版本号）。
//
// v3.13.49 更新：新增「账户余额为负时，每天结算的积分自动按比例还款」功能（逻辑都在
// index.html 里，这里没有改动，只是同步升了缓存版本号，让两台设备都拿到新的 index.html）。
//
// v3.13.48 更新（修复家长端收不到孩子端最新记录、要反复开关 App 才同步的问题）：
// 之前这里的 fetch 处理器会拦截"所有"GET 请求，连 Firestore 的跨域长连接请求
// （firestore.googleapis.com 的 WebChannel / long polling 下行通道，本质上是一条
// 挂起很久的 GET）也被 Service Worker 代理了一遍，还会把响应 clone 后试图写进缓存。
// iOS 会很快回收闲置的 Service Worker，被它代理着的长连接就会无声地卡住或断掉，
// 表现就是：实时监听不再收到新数据，直到整个 App 被划掉重开。
// 现在只处理同源的 GET 请求（也就是 index.html / sw.js 自己），所有跨域请求
// （Firestore、Firebase 登录、gstatic 的 SDK 脚本）一律不拦截，直接走网络。
//
// v3.13.47 更新：记账页「手动记一笔」平时收支功能，从原来只有家长能用，开放给
// 孩子自己也能记（比如收到的零花钱、自己买了什么）。孩子只能新增，不能修改或
// 删除——流水列表里的✕删除按钮仍然只在家长身份下才会出现，App 里本来就没有
// "改"这条流水的功能，家长也一样不能改，只能删了重记。汇率设置、限时优惠、货币
// 互转、调整初始金额这几项账户管理功能，仍然只有家长能看到。
var CACHE_PREFIX = 'u-points-cache-';
var CACHE_NAME = CACHE_PREFIX + 'v3.13.71';
var APP_SHELL = ['./', './index.html'];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(
        // 只删自己前缀、且不是当前版本的缓存；别的 App 的缓存（不同前缀）一律不碰
        keys.filter(function(k){ return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME; })
            .map(function(k){ return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event){
  var req = event.request;
  var url = new URL(req.url);

  // 只处理同源 GET：跨域请求（Firestore 长连接、Firebase Auth、gstatic SDK 等）
  // 直接放行，不经过 Service Worker，也不进缓存。
  if(req.method !== 'GET' || url.origin !== self.location.origin){
    return;
  }

  event.respondWith(
    fetch(req, { cache: 'no-store' }).then(function(res){
      if(res && res.status === 200){
        var resClone = res.clone();
        caches.open(CACHE_NAME).then(function(cache){ cache.put(req, resClone); });
      }
      return res;
    }).catch(function(){
      // 只在自己的缓存里找（caches.match 不指定 cacheName 会翻遍整个域名下所有 App 的缓存）
      var opts = { cacheName: CACHE_NAME };
      return caches.match(req, opts).then(function(cached){
        return cached || caches.match('./index.html', opts);
      });
    })
  );
});