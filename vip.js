/* 訂閱者專屬的實驗遊戲：密碼門＋卡片上的 🔒（使用者 2026-12-18 要求）。
 * 密碼由科學隊長在那一集的節目裡唸出來；每個遊戲各自一組。
 * 只存密碼的 sha256（"kidsci-vip|代號|密碼"），解鎖後記在 localStorage kidsci-vip（換密碼就會重新上鎖）。
 * 網站沒有後端，懂技術的人可以繞過，這只是給小朋友的訂閱福利，不是真的保全。
 * 下面 LOCKS 由 tools/vip_lock.py 產生，不要手改；加鎖、換密碼、解除都用那支工具。 */
(function () {
  var LOCKS = /*LOCKS:START*/{
    "chopsticks": {"h": "8b3acd987024942f2c7c8a9313a9f4edabdd1698d6948569eabbed58f67c3ee0", "n": 4, "zh": "用筷子夾火箭", "en": "Catch a rocket with chopsticks", "ep": [{"code": "c37", "title": "用筷子夾住太空船！星艦 Starship 第一次從太空回家被「接住」"}]},
    "crop": {"h": "c6c01350d55deef6f3b35184ad7e3a684731bc350841747b0621e2f793f940c7", "n": 4, "zh": "臭臭鳥麝雉求生記", "en": "Hoatzin: stinkbird survival", "ep": [{"code": "213", "title": "披著羽毛的乳牛：揭開亞馬遜「臭臭鳥」麝雉的恐龍身世之謎"}]},
    "fireworks": {"h": "834763f09ddce58319defdc02855547b0256a84f7a0edfff3c89f9dbff30bdc5", "n": 4, "zh": "煙火師的化學密碼", "en": "The firework maker's chemistry code", "ep": [{"code": "59", "title": "繽紛閃耀的夜空舞會：解開煙火顏色的化學密碼"}, {"code": "54", "title": "物質的變身遊戲：認識物理與化學變化的魔法"}]},
    "foxjump": {"h": "e79900e13ef358d7f02cb0af5b00a78c49ebff7968f2b49f1e08c7337462eab0", "n": 4, "zh": "狐狸雪地跳", "en": "Fox Snow Pounce", "ep": [{"code": "c15", "title": "披著狗皮的貓？狐狸的生存黑科技與磁場定位傳奇"}]},
    "glide": {"h": "3d78d4b9eb29287bb900d14682477532aa288c322097dd9ec1dab72471bb0b55", "n": 4, "zh": "飛鼠夜空滑翔", "en": "Flying squirrel night glide", "ep": [{"code": "227", "title": "夜空中的滑翔翼！飛鼠的粉紅螢光與空氣動力學秘密"}]},
    "musclepull": {"h": "37cd4fd73fe980350f557959ca4f5335dc7998f4d3f2307f354c9fcf5323228e", "n": 4, "zh": "肌肉只會拉！", "en": "Muscles only pull!", "ep": [{"code": "s55", "title": "啟動人體無敵引擎！微觀下的肌肉三大家族與分子彈簧"}, {"code": "s56", "title": "解密表情大師與肌肉的記憶超能力！還有大腦通訊的新發現"}]},
    "orcawave": {"h": "47419fbc1595dd765b403e069421e448b8e8d6c246e961d4328bc529f55fe7c4", "n": 4, "zh": "虎鯨浪花戰術", "en": "The orca wave attack", "ep": [{"code": "231", "title": "深藍色的高智商異客：揭開海豚與虎鯨不為人知的「外星」文明"}]},
    "rexhunt": {"h": "6d52c5e41ab16d4e9830dde04f7e9a08b2f7f2c2199d86015288f2c1f27de77d", "n": 4, "zh": "當一隻雷克斯暴龍：埋伏狩獵和恐龍末日", "en": "Be a T. rex: ambush hunting and the end of the dinosaurs", "ep": [{"code": "153", "title": "雷克斯暴龍：陸地霸主的傳奇（上集）"}, {"code": "154", "title": "雷克斯暴龍：陸地霸主的傳奇（下集）"}, {"code": "155", "title": "恐龍末日：解鎖6600萬年前的滅絕密碼"}]},
    "roadrunner": {"h": "a9c6f8be217b629c1b4cac86c835ffc807afe44e5c957865f7b538e053f4952d", "n": 4, "zh": "荒漠極速走鵑", "en": "Desert speedster: the roadrunner", "ep": [{"code": "c31", "title": "荒漠極速超跑鳥：有翅膀卻不愛飛、專吃毒蛇的「走鵑」傳奇"}]},
    "shrimp": {"h": "8b8a20574e692bb82a631127a9a1cb43af82d02dcfe9a34cd50f277fd14b28b4", "n": 4, "zh": "螳螂蝦的彈簧拳", "en": "The mantis shrimp’s spring punch", "ep": [{"code": "244", "title": "海底最強生化戰士：雀尾螳螂蝦的爆破神拳與奇幻視覺"}]}
  }/*LOCKS:END*/;
  var KEY = 'kidsci-vip';
  var APPLE = 'https://podcasts.apple.com/tw/podcast/id1812447277';
  var SPOTIFY = 'https://open.spotify.com/show/1eyISRdcgDTwZqIqrP1qKv';

  function store() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(slug, h) { try { var s = store(); s[slug] = h; localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 存不了就只有這一次打開 */ } }
  function en() { return /^en/i.test(document.documentElement.lang || ''); }
  function slugOf(href) {
    var m = (href || '').match(/^(?:https?:\/\/lab\.kidsci\.app)?(?:\.\.)?\/([a-z0-9]+)\/?(?:[?#].*)?$/i);
    return m ? m[1] : null;
  }
  var here = (location.pathname.split('/').filter(Boolean)[0] || '');

  /* ---------- 首頁、目錄的卡片：加 🔒 訂閱者專屬 ---------- */
  var BADGE = 'kidsci-vip-badge';
  function badges() {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], s = slugOf(a.getAttribute('href'));
      if (!s || !LOCKS[s] || s === here || a.querySelector('.' + BADGE)) continue;
      var b = document.createElement('span');
      b.className = BADGE + (a.classList.contains('feat') ? ' on-card' : '');
      b.setAttribute('data-zh', '🔒 訂閱者專屬');
      b.setAttribute('data-en', '🔒 Subscribers');
      b.textContent = en() ? b.getAttribute('data-en') : b.getAttribute('data-zh');
      a.appendChild(b);
    }
    var all = document.querySelectorAll('.' + BADGE);
    for (var j = 0; j < all.length; j++) {
      var want = en() ? all[j].getAttribute('data-en') : all[j].getAttribute('data-zh');
      if (all[j].textContent !== want) all[j].textContent = want;
    }
  }

  var css = '.' + BADGE + '{display:inline-block;margin-left:6px;padding:2px 8px;border-radius:999px;background:#ffcf5c;color:#3a2500;font:800 12px/1.5 system-ui,-apple-system,"PingFang TC","Noto Sans TC",sans-serif;vertical-align:middle;white-space:nowrap}' +
    'a.feat{position:relative}.' + BADGE + '.on-card{position:absolute;top:10px;right:10px;margin:0;box-shadow:0 2px 8px #0006}' +
    '#kidsci-vip{position:fixed;inset:0;z-index:10001;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;' +
    'background:rgba(8,18,32,.62);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);font:16px/1.55 system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif;color:#fff}' +
    '#kidsci-vip .box{width:min(440px,100%);margin:auto;background:#102033;border:2px solid #ffcf5c;border-radius:22px;padding:22px 20px 18px;box-shadow:0 12px 40px #000a;text-align:center}' +
    '#kidsci-vip .lock{font-size:46px;line-height:1;display:inline-block}' +
    '#kidsci-vip h2{margin:6px 0 4px;font-size:22px;color:#ffcf5c}' +
    '#kidsci-vip .game{margin:0 0 12px;font-size:15px;color:#d7e6f5}' +
    '#kidsci-vip .cap{display:flex;gap:10px;align-items:center;text-align:left;background:#1a3150;border-radius:14px;padding:10px 12px;margin:0 0 12px}' +
    '#kidsci-vip .cap img{width:52px;height:52px;border-radius:50%;flex:none;background:#fff}' +
    '#kidsci-vip .eps{list-style:none;margin:0 0 14px;padding:0;text-align:left}' +
    '#kidsci-vip .eps a{display:block;margin:6px 0;padding:8px 12px;border-radius:12px;background:#14263a;border:1px solid #3b5876;color:#fff;text-decoration:none;font-weight:700;font-size:14px}' +
    '#kidsci-vip .eps a:hover{background:#1f3a55}' +
    '#kidsci-vip form{display:flex;gap:8px;justify-content:center;margin:0 0 6px}' +
    '#kidsci-vip input{width:150px;min-height:54px;border-radius:14px;border:2px solid #3b5876;background:#fff;color:#102033;text-align:center;font:800 28px/1 ui-monospace,Menlo,monospace;letter-spacing:8px;padding:0 6px}' +
    '#kidsci-vip input:focus{outline:3px solid #ffcf5c;outline-offset:2px}' +
    '#kidsci-vip button{min-height:54px;padding:0 18px;border:0;border-radius:14px;background:#ff8a3d;color:#fff;font:800 18px/1 system-ui,-apple-system,"PingFang TC",sans-serif;cursor:pointer}' +
    '#kidsci-vip button:focus-visible{outline:3px solid #ffcf5c;outline-offset:2px}' +
    '#kidsci-vip .msg{min-height:24px;margin:2px 0 10px;font-weight:700;color:#ffcf5c}' +
    '#kidsci-vip .msg.bad{color:#ff9b9b}#kidsci-vip .msg.ok{color:#8ff0a4;font-size:20px}' +
    '#kidsci-vip .sub{margin:4px 0 0;padding-top:12px;border-top:1px solid #2b4664;font-size:13.5px;color:#c4d6ea}' +
    '#kidsci-vip .sub .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0 6px}' +
    '#kidsci-vip .sub .row a{padding:8px 14px;border-radius:999px;color:#fff;text-decoration:none;font-weight:800;font-size:14px}' +
    '#kidsci-vip .apple{background:#a64bf4}#kidsci-vip .spotify{background:#1db954}' +
    '#kidsci-vip .home{color:#9fc6ee;font-size:13px}' +
    '#kidsci-vip.shake .box{animation:kidsci-vip-shake .42s}' +
    '#kidsci-vip.open .lock{animation:kidsci-vip-pop .6s}' +
    '@keyframes kidsci-vip-shake{0%,100%{transform:none}20%{transform:translateX(-12px)}40%{transform:translateX(10px)}60%{transform:translateX(-7px)}80%{transform:translateX(4px)}}' +
    '@keyframes kidsci-vip-pop{0%{transform:scale(1)}40%{transform:scale(1.5) rotate(-12deg)}100%{transform:scale(1)}}' +
    '@media (prefers-reduced-motion:reduce){#kidsci-vip.shake .box,#kidsci-vip.open .lock{animation:none}}' +
    '@media (max-width:380px){#kidsci-vip .box{padding:18px 14px 14px}#kidsci-vip input{width:124px;font-size:24px;letter-spacing:5px}#kidsci-vip button{padding:0 14px;font-size:16px}}';
  var style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);

  function epLabel(code) {
    if (/^\d+$/.test(code)) return 'EP.' + code;
    if (/^c\d+$/.test(code)) return 'C.' + code.slice(1);
    if (/^s\d+$/.test(code)) return 'SP.' + code.slice(1);
    return code.toUpperCase();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function sha(text) {
    var bytes = new TextEncoder().encode(text);
    return crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    });
  }
  function clean(v) {
    return String(v || '').replace(/[\uFF10-\uFF19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).replace(/\s+/g, '').toLowerCase();
  }

  /* ---------- 這一頁是上鎖的遊戲：密碼門 ---------- */
  function gate(slug, L) {
    if (store()[slug] === L.h) return;
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return; // 太舊的瀏覽器驗不了，就直接放行
    var wrong = 0, done = false, others = [];
    var el = document.createElement('div');
    el.id = 'kidsci-vip';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'kidsci-vip-title');

    function text() {
      var E = en(), name = E ? L.en : L.zh;
      var eps = L.ep.map(function (e) {
        return '<li><a href="https://play.kidsci.app/ep/' + esc(e.code) + '/" target="_blank" rel="noopener">🎧 ' + esc(epLabel(e.code)) + ' ' + esc(e.title) + '</a></li>';
      }).join('');
      el.innerHTML = '<div class="box">' +
        '<span class="lock" aria-hidden="true">🔒</span>' +
        '<h2 id="kidsci-vip-title">' + (E ? 'Subscribers-only game' : '訂閱者專屬實驗遊戲') + '</h2>' +
        '<p class="game">' + (E ? '“' + esc(name) + '” is a secret gift for subscribers of the Science Stories podcast (科學好好聽).' : '「' + esc(name) + '」是《科學好好聽》訂閱者的祕密福利！') + '</p>' +
        '<div class="cap"><img src="captain.png" alt="" width="52" height="52" onerror="this.remove()"><div>' +
        (E ? 'The password is hidden in ' + (L.ep.length > 1 ? 'these episodes' : 'this episode') + '. Listen for Captain Science to say the ' + L.n + ' digits!'
           : '密碼藏在' + (L.ep.length > 1 ? '這幾集' : '這一集') + '裡，仔細聽科學隊長說出 ' + L.n + ' 個數字！') + '</div></div>' +
        (eps ? '<ul class="eps">' + eps + '</ul>' : '') +
        '<form novalidate><input type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="' + (L.n + 4) + '" aria-label="' + (E ? 'Password' : '密碼') + '" placeholder="' + new Array(L.n + 1).join('•') + '">' +
        '<button type="submit">' + (E ? 'Unlock' : '解鎖') + '</button></form>' +
        '<p class="msg" aria-live="polite"></p>' +
        '<div class="sub">' + (E ? 'Not a subscriber yet? Subscribe to 科學好好聽 on Apple Podcasts or Spotify — the first month is free.' : '還沒訂閱嗎？在 Apple Podcasts 或 Spotify 訂閱「科學好好聽」，第一個月免費！') +
        '<div class="row"><a class="apple" href="' + APPLE + '" target="_blank" rel="noopener">🍎 Apple Podcasts</a><a class="spotify" href="' + SPOTIFY + '" target="_blank" rel="noopener">🟢 Spotify</a></div>' +
        '<a class="home" href="https://lab.kidsci.app/' + (E ? '?lang=en' : '') + '" target="_top">' + (E ? '← Play the free experiment games' : '← 先去玩免費的實驗遊戲') + '</a></div>' +
        '</div>';
      wire();
    }

    function msg(t, cls) { var m = el.querySelector('.msg'); m.className = 'msg' + (cls ? ' ' + cls : ''); m.textContent = t; }
    function check() {
      var input = el.querySelector('input'), v = clean(input.value);
      if (done || !v) return;
      sha('kidsci-vip|' + slug + '|' + v).then(function (h) {
        if (h === L.h) {
          done = true;
          save(slug, h);
          el.classList.add('open');
          el.querySelector('.lock').textContent = '🔓';
          msg(en() ? 'Unlocked! Have fun!' : '解鎖成功！開始玩吧！', 'ok');
          try { navigator.vibrate && navigator.vibrate(30); } catch (e) { /* 沒有震動也沒關係 */ }
          setTimeout(close, 900);
        } else {
          wrong++;
          input.value = '';
          el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
          try { navigator.vibrate && navigator.vibrate([40, 60, 40]); } catch (e) { /* 沒有震動也沒關係 */ }
          msg(wrong < 3 ? (en() ? 'Not quite — listen to Captain Science again!' : '密碼不對喔，再聽一次科學隊長怎麼說！')
                        : (en() ? 'Tip: the captain says the ' + L.n + ' digits in the episode. Ask a grown-up to help!' : '小提示：科學隊長會在節目裡唸出 ' + L.n + ' 個數字，可以請大人一起聽！'), 'bad');
          input.focus();
        }
      });
    }
    function wire() {
      var form = el.querySelector('form'), input = el.querySelector('input');
      form.addEventListener('submit', function (e) { e.preventDefault(); check(); });
      input.addEventListener('input', function () { if (clean(input.value).length === L.n) check(); });
      if (window.matchMedia && matchMedia('(pointer:fine)').matches) setTimeout(function () { input.focus(); }, 50);
    }
    var hidden = [];
    function close() {
      el.remove();
      hidden.forEach(function (n) { n.inert = false; n.removeAttribute('aria-hidden'); });
      document.documentElement.style.overflow = '';
    }
    function open() {
      text();
      var kids = document.body.children;
      for (var i = 0; i < kids.length; i++) {
        var n = kids[i];
        if (n === el || n.tagName === 'SCRIPT' || n.tagName === 'STYLE') continue;
        n.inert = true; n.setAttribute('aria-hidden', 'true'); hidden.push(n);
      }
      document.body.appendChild(el);
      document.documentElement.style.overflow = 'hidden';
      new MutationObserver(function () { if (!done) { var v = el.querySelector('input').value; text(); el.querySelector('input').value = v; } })
        .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
    open();
  }

  function start() {
    if (LOCKS[here]) gate(here, LOCKS[here]);
    badges();
    var t = 0; // 目錄是 JavaScript 畫出來的，畫好、換語言時再標一次（等 0.2 秒，不要每個小變動都掃）
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(badges, 200); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
