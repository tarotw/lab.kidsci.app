// 過關檢查：用每個實驗遊戲的測試掛勾（window.__<代號>.play(i)）自動玩第 1、2 關，
// 玩的時候一直把焦點放在畫面上的某個按鈕（就像小朋友剛按過它）。
// 抓得到「過關後重畫按鈕區出錯、動畫停住、下一關開不動」這一類只有真的按過按鈕才會出現的錯誤
// （2026-12-06 自駕車大腦 robocar 就是這樣：用 play() 自動玩不會出錯，小朋友按了 ◀ 再過關就整個停住）。
// 用法：專案根目錄開 python3 -m http.server 8100，再
//   NODE_PATH=/opt/node-tools/node_modules node tools/playcheck.cjs <代號…>
// 每關最多等 40 秒；有錯會印出 JSON 並以結束碼 1 結束。
const { chromium } = require('playwright');
const slugs = process.argv.slice(2);
// 訂閱者專屬的遊戲（vip.js）：測試時先當作已經輸入過密碼
const fs = require('fs'), vipSrc = fs.readFileSync(require('path').join(__dirname, '..', 'vip.js'), 'utf8');
const VIP_LOCKS = JSON.parse(vipSrc.slice(vipSrc.indexOf('/*LOCKS:START*/') + 15, vipSrc.indexOf('/*LOCKS:END*/')));
const VIP_UNLOCKED = JSON.stringify(Object.fromEntries(Object.entries(VIP_LOCKS).map(([k, v]) => [k, v.h])));
const UNLOCK_ALL = (v) => { try { localStorage.setItem('kidsci-vip', v); } catch (e) { /* 沒關係 */ } };
if (!slugs.length) { console.log('用法：node tools/playcheck.cjs <代號…>'); process.exit(1); }
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const slug of slugs) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(UNLOCK_ALL, VIP_UNLOCKED);
    const p = await ctx.newPage(); const errs = new Set();
    p.on('pageerror', (e) => errs.add(e.message.slice(0, 160)));
    await p.addInitScript(() => { window.__rafN = 0; const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => r((t) => { window.__rafN++; f(t); }); });
    try {
      await p.goto(`http://localhost:8100/${slug}/`, { waitUntil: 'load' }); await p.waitForTimeout(700);
      if (!(await p.evaluate((s) => !!(window['__' + s] && window['__' + s].play), slug))) { console.log(`?? ${slug}：沒有 window.__${slug}.play，請手動玩到第 2 關`); bad++; await ctx.close(); continue; }
      for (const lv of [0, 1]) {
        await p.evaluate(([s, i]) => window['__' + s].play(i), [slug, lv]);
        for (let k = 0; k < 160; k++) {
          await p.evaluate(() => {
            const bs = [...document.querySelectorAll('button:not([disabled])')].filter((x) => x.id && x.offsetParent && !x.closest('footer, .seo-about'));
            const x = bs[Math.floor(Math.random() * bs.length)]; if (x) x.focus({ preventScroll: true });
          });
          await p.waitForTimeout(250);
        }
      }
      const a = await p.evaluate(() => window.__rafN); await p.waitForTimeout(800); const c = await p.evaluate(() => window.__rafN);
      const dead = a > 0 && c === a;
      if (errs.size || dead) { bad++; console.log(JSON.stringify({ slug, errs: [...errs], dead })); } else console.log(`ok ${slug}`);
    } catch (e) { bad++; console.log(JSON.stringify({ slug, test: e.message.slice(0, 120) })); }
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
