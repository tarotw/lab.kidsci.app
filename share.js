/* 全站 GA4（kidsci-lab，G-MM1EMEPSLH）：確保每一個實驗頁與目錄頁都有記錄，不只首頁。 */
(function () {
  var ID = 'G-MM1EMEPSLH';
  if (window.__kidsciLabGA || document.querySelector('script[src*="' + ID + '"]')) return;
  window.__kidsciLabGA = true;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  window.gtag('js', new Date());
  window.gtag('config', ID);
})();
/* Meta Pixel（科學好好聽 網站 Pixel，1913391600020209）：不收個資，只送匿名瀏覽與獨立實驗開啟事件。 */
(function () {
  var PIXEL_ID = '1913391600020209';
  if (window.__kidsciMetaPixel || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  window.__kidsciMetaPixel = true;
  (function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = true; t.src = v;
    s = b.getElementsByTagName(e)[0];
    if (s && s.parentNode) s.parentNode.insertBefore(t, s); else b.head.appendChild(t);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  try {
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    var slug = (location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0] || '');
    if (slug && slug !== 'catalog' && window.top === window.self) {
      window.fbq('track', 'ViewContent', { content_type: 'science_lab', content_ids: [slug] });
      window.fbq('trackCustom', 'LabOpen', { lab_slug: slug, placement: 'lab_direct' });
    }
  } catch (e) {}
})();
/* 分享按鈕：每個實驗遊戲頁都有（tools/share_inject.py 會把這支程式加進每一頁）。
 * - 有上方工具列（.topbar）的頁面：按鈕放在語言切換的左邊；頁面重畫（切換語言）後會自動補回來。
 * - 沒有工具列的頁面：右下角一顆小按鈕。
 * - 被宇宙島用框架嵌進去的時候不顯示（宇宙島的視窗上方已經有分享按鈕）。
 * 按下去：手機用系統的分享選單（LINE、Facebook……）；電腦複製連結並提示。 */
/* 全站保護（在宇宙島框架裡也要有）：手指按住一顆按鈕的時候剛好過關或失敗，同一個位置換成新按鈕，
 * 放開手指那一下會被瀏覽器當成按了新按鈕（例如直接跳過結論、直接開始下一關）。
 * 按下去的那顆已經不在畫面上、而且這一下不是同一顆（id 不同）就吞掉。鍵盤的按（detail 0）不受影響。 */
(function () {
  var down = null, upT = 0;
  var btn = function (el) { return el && el.closest ? el.closest('button, a, [role="button"]') : null; };
  addEventListener('pointerdown', function (e) { down = e.target; }, true);
  addEventListener('pointerup', function () { upT = Date.now(); }, true);
  addEventListener('click', function (e) {
    var d = down; down = null;
    if (!d || d.isConnected || e.detail === 0 || Date.now() - upT > 400) return;
    var a = btn(d), b = btn(e.target);
    if (a && b && a.id && a.id === b.id) return;   // 重畫之後還是同一顆按鈕
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);
})();
/* 記住語言：網址 ?lang=en／?lang=zh 優先（也會記住），不然用上次選的（localStorage kidsci-lang）。
 * 每個遊戲、目錄都用 #zh／#en 兩顆按鈕切換：一打開就替小朋友按下對的那顆；之後按哪顆就記哪個。
 * 在宇宙島的框架裡只看網址，不套用記住的語言（宇宙島是中文的）。 */
(function () {
  var KEY = 'kidsci-lang', q = (location.search.match(/[?&]lang=(en|zh)/i) || [])[1];
  var get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) { /* 存不了也沒關係 */ } };
  if (q) { q = q.toLowerCase(); if (window.top === window.self) set(q); }
  var want = q || (window.top === window.self ? get() : null);
  addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#en, #zh') : null;
    if (b && e.isTrusted) set(b.id);
  }, true);
  if (want !== 'en') return;
  var tries = 0;
  (function apply() {
    if (/^en/i.test(document.documentElement.lang || '')) return;
    var b = document.getElementById('en');
    if (b) b.click();
    if (tries++ < 30) setTimeout(apply, 100);
  })();
})();
(function () {
  if (window.top !== window.self) return;
  var ID = 'kidsci-share';
  var css = '.' + ID + '{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 14px;border-radius:999px;border:1px solid #3b5876;' +
    'background:#14263a;color:#fff;font:700 14px/1 system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;cursor:pointer;white-space:nowrap;flex:none}' +
    '.' + ID + ':hover{background:#1f3a55}.' + ID + ':focus-visible{outline:3px solid #ffc46b;outline-offset:2px}' +
    '.' + ID + '.float{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:9999;box-shadow:0 4px 14px #0008}' +
    '.topbar .' + ID + '{margin-left:auto;margin-right:8px}' +
    '@media (max-width:520px){.topbar .' + ID + ' .t{display:none}.topbar .' + ID + '{padding:0 10px;margin-right:4px}}' +
    /* 320 寬（iPhone SE）：標誌＋🎮 標籤＋🔗＋中文／EN 要擠得下，不然整頁會被瀏覽器縮小 */
    '@media (max-width:380px){.topbar{gap:6px;padding-left:8px;padding-right:8px}.topbar .brand img{width:74px;height:30px}' +
    '.topbar .gamepill{font-size:11.5px;padding:3px 8px;margin-left:2px}.topbar .switch button{min-width:38px;min-height:38px;font-size:13px;padding:0 4px}' +
    '.topbar .' + ID + '{padding:0 8px;margin-right:2px;min-height:36px}}' +
    /* 英文的「🎮 Experiment game」比較長：手機上讓它斷成兩行 */
    '@media (max-width:520px){html[lang^=en] .topbar .gamepill{white-space:normal;line-height:1.1;max-width:104px;text-align:center}}' +
    '@media (max-width:380px){html[lang^=en] .topbar .gamepill{font-size:10.5px;max-width:84px;padding:3px 7px}html[lang^=en] .topbar .brand img{width:64px;height:26px}}' +
    '#' + ID + '-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10000;max-width:calc(100vw - 32px);padding:10px 16px;border-radius:12px;' +
    'background:#102033;color:#fff;border:1px solid #3b5876;font:600 14px/1.5 system-ui,-apple-system,"PingFang TC","Noto Sans TC",sans-serif;box-shadow:0 6px 20px #0009}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function en() { return /^en/i.test(document.documentElement.lang || ''); }
  function url() {
    var c = document.querySelector('link[rel="canonical"]');
    var u = (c && c.href) || (location.origin + location.pathname);
    return en() ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'lang=en' : u;
  }
  function toast(msg) {
    var t = document.getElementById(ID + '-toast');
    if (!t) { t = document.createElement('div'); t.id = ID + '-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.remove(); }, 3200);
  }
  function copy(link) {
    var done = function () { toast(en() ? 'Link copied. Paste it into LINE or Facebook!' : '連結已複製！貼到 LINE 或 Facebook 就能分享'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(link).then(done, function () { window.prompt(en() ? 'Copy this link:' : '複製這個連結：', link); });
    } else {
      window.prompt(en() ? 'Copy this link:' : '複製這個連結：', link);
    }
  }
  function share() {
    var link = url();
    var title = document.title;
    if (navigator.share) {
      navigator.share({ title: title, text: title, url: link }).catch(function (err) {
        if (!err || err.name !== 'AbortError') copy(link);
      });
    } else {
      copy(link);
    }
  }
  function label(b) {
    b.innerHTML = '🔗<span class="t">' + (en() ? 'Share' : '分享') + '</span>';
    b.setAttribute('aria-label', en() ? 'Share this game' : '分享這個實驗遊戲');
  }
  function make() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = ID;
    b.addEventListener('click', share);
    label(b);
    return b;
  }
  function place() {
    var bar = document.querySelector('.topbar');
    var old = document.querySelector('.' + ID);
    if (bar) {
      if (old && bar.contains(old)) { label(old); return; }
      if (old) old.remove();
      var last = bar.lastElementChild;
      bar.insertBefore(make(), last || null);
    } else if (!old && document.readyState === 'complete') {
      var f = make();
      f.classList.add('float');
      document.body.appendChild(f);
    }
  }
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; place(); });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });
  if (document.readyState === 'complete') place();
  else window.addEventListener('load', function () { setTimeout(place, 300); });
})();

/* 手機：面板裡第一個主按鈕（.cta）在第一個畫面以下時，貼在畫面底部，不用先往下捲才看得到「開始」（2026-12-20）。桌機不受影響。 */
(function () {
  if (window.__kidsciStickyCta) return;
  window.__kidsciStickyCta = true;
  var st = document.createElement('style');
  st.id = 'kidsci-sticky-cta';
  st.textContent = '@media (max-width: 860px) { .lab .panel > .cta:not(.cta ~ .cta) { position: sticky; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); z-index: 6; box-shadow: 0 8px 22px rgba(0, 0, 0, .5); } }';
  (document.head || document.documentElement).appendChild(st);
})();

/* 手機：主按鈕連 sticky 都還在第一個畫面以下（畫面或說明比較高的遊戲）時，在畫面底部浮一顆一樣的按鈕，按了就是按真的按鈕。
   玩家一按過主按鈕、或碰過遊戲畫面，就不再出現（之後由上面的 sticky 接手）。桌機不會出現。（2026-12-20） */
(function () {
  if (window.__kidsciCtaFab || !window.matchMedia) return;
  window.__kidsciCtaFab = true;
  var mq = window.matchMedia('(max-width: 860px)'), fab = null, done = false;
  var st = document.createElement('style');
  st.textContent = '#kidsci-fab { position: fixed; left: 16px; right: 16px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); width: auto; margin: 0; z-index: 60; box-shadow: 0 8px 22px rgba(0, 0, 0, .55); } @media (min-width: 861px) { #kidsci-fab { display: none !important; } }';
  (document.head || document.documentElement).appendChild(st);
  function cta() {
    var a = document.querySelectorAll('.lab .panel .cta');
    for (var i = 0; i < a.length; i++) if (a[i].offsetParent) return a[i];
    return null;
  }
  function stop() { done = true; if (fab) { fab.remove(); fab = null; } }
  function tick() {
    if (done) return;
    var c = mq.matches ? cta() : null, show = false;
    if (c && !c.disabled) show = c.getBoundingClientRect().bottom > window.innerHeight - 2;
    if (!show) { if (fab) fab.style.display = 'none'; return; }
    if (!fab) {
      fab = document.createElement('button');
      fab.type = 'button'; fab.id = 'kidsci-fab';
      fab.addEventListener('click', function () { var c2 = cta(); stop(); if (c2 && !c2.disabled) c2.click(); });
      document.body.appendChild(fab);
    }
    fab.className = c.className;
    if (fab.innerHTML !== c.innerHTML) fab.innerHTML = c.innerHTML;
    fab.style.display = '';
  }
  document.addEventListener('pointerdown', function (e) {
    var t = e.target;
    if (!t || !t.closest || t.closest('#kidsci-fab')) return;
    if (t.closest('.lab .stage, .lab .panel .cta')) stop();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { var t = e.target; if (t && t.closest && t.closest('.lab .panel .cta')) stop(); } }, true);
  window.addEventListener('scroll', tick, { passive: true });
  window.addEventListener('resize', tick);
  setInterval(tick, 300);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
})();
