// 替實驗頁做分享縮圖 <資料夾>/og.jpg（1200×630；Facebook／LINE／X 分享時顯示），並把 index.html 的 og:image 等標籤改好。
// 先在專案根目錄開本機網站：python3 -m http.server 8100
// 用法：node tools/og/make_og.mjs <資料夾…>      只做指定的頁面（首頁用 . ）
//       node tools/og/make_og.mjs --missing      做所有「分享圖還只是小標誌或沒有圖」的頁面
//       node tools/og/make_og.mjs --all          上面那些，再加上全部重做已經用 og.jpg 的頁面（改了 card.html 版型之後用）
// 需要 playwright 和 Pillow；3D 的頁面用 SwiftShader。CHROMIUM_PATH 可指定瀏覽器。
// 步驟：1. 打開實驗，拍下最大的畫布（或整個畫面）；2. 用 card.html 疊上標誌、標題、問題；3. 存成 JPEG；4. 改 index.html 的 meta。
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(new URL('../../', import.meta.url).pathname), dir = path.join(root, 'tools/og/');
const BASE = process.env.LAB_BASE || 'http://localhost:8100', SITE = 'https://lab.kidsci.app';
const TOPIC = { animal: '🐾 動物實驗遊戲', biology: '🌱 生命實驗遊戲', digital: '💻 數位實驗遊戲', earth: '🌏 地球實驗遊戲', math: '🔢 數學實驗遊戲', physics: '⚙️ 物理實驗遊戲', space: '🚀 太空實驗遊戲' };
// 沒在目錄裡的頁面，或想指定文字的頁面
const EXTRA = {
  '.': { title: '科學好好聽 實驗遊戲', en: 'Science Good Listen experiment games', q: '聽完故事，動手玩科學！闖關、收集、破案的實驗遊戲：動物、地球、太空和物理。', kicker: '🎮 實驗遊戲', icon: '🎮' },
  catalog: { title: '全部實驗遊戲', en: 'All experiment games', q: '選一個問題，動手玩玩看，看看會發生什麼事。', kicker: '🎮 實驗遊戲目錄', icon: '🗂️' },
  batch01: { title: '動物機制實驗室', en: 'Animal science labs', q: '可以直接動手操作的動物科學模型，中英雙語。', kicker: '🐾 動物機制', icon: '🐾' },
};
// 拍照前先讓畫面動起來（有 window.__xxx 測試介面的實驗才需要）
const PREP = {
  forktong: async (p) => { await p.evaluate(() => window.__forktong.play(1)); await p.waitForTimeout(11000); },
  foxfur: async (p) => { await p.evaluate(() => window.__foxfur.play(0)); await p.waitForTimeout(12000); },
  platbill: async (p) => { await p.evaluate(() => window.__platbill.play(4)); await p.waitForTimeout(12000); },
  scales: async (p) => { await p.evaluate(() => window.__scales.play(4)); await p.waitForTimeout(12000); },
  birdnav: async (p) => { await p.evaluate(() => window.__birdnav.play(0)); await p.waitForTimeout(13000); },
  dungnav: async (p) => { await p.evaluate(() => window.__dungnav.play(4)); await p.waitForTimeout(12000); },
  locust: async (p) => { await p.evaluate(() => window.__locust.play(2)); await p.waitForTimeout(3500); },
  hoofspr: async (p) => { await p.evaluate(() => window.__hoofspr.play(4)); await p.waitForTimeout(12000); },
  wolfcare: async (p) => { await p.evaluate(() => window.__wolfcare.play(1)); await p.waitForTimeout(7000); },
  diveoxy: async (p) => { await p.evaluate(() => window.__diveoxy.play(3)); await p.waitForTimeout(15000); },
  rayfin: async (p) => { await p.evaluate(() => window.__rayfin.play(3)); await p.waitForTimeout(11500); },
  seapadd: async (p) => { await p.evaluate(() => window.__seapadd.play(2)); await p.waitForTimeout(3300); },
  sunwarm: async (p) => { await p.evaluate(() => { document.querySelector('.tabs')?.scrollIntoView(); window.__sunwarm.play(2); }); await p.waitForTimeout(12000); },
  shrimp: async (p) => { await p.evaluate(() => window.__shrimp.play(4)); await p.waitForFunction(() => { const g = window.__shrimp.pg; return g.s.strikes >= 3 && g.anim && g.anim.t > 0.5 && g.anim.t < 0.6; }, null, { timeout: 20000 }); },
  sharkel: async (p) => { await p.evaluate(() => window.__sharkel.play(1)); await p.waitForTimeout(10000); },
  whalsnd: async (p) => { await p.evaluate(() => window.__whalsnd.play(4)); await p.waitForTimeout(12000); },
  reefpair: async (p) => { await p.evaluate(() => window.__reefpair.play(2)); await p.waitForTimeout(12000); },
  gpsfind: async (p) => { await p.evaluate(() => { document.querySelector('.stage').scrollIntoView(); window.__gpsfind.play(3); }); await p.waitForTimeout(12000); },
  coinhunt: async (p) => { await p.evaluate(() => window.__coinhunt.play(4)); await p.waitForTimeout(12000); },
  svante: async (p) => { await p.evaluate(() => window.__svante.play(4)); await p.waitForTimeout(15000); },
  heartpath: async (p) => { await p.evaluate(() => window.__heartpath.play(4)); await p.waitForTimeout(12000); },
  caecilian: async (p) => { await p.evaluate(() => window.__caecilian.play(2)); await p.waitForTimeout(14000); },
  roadrunner: async (p) => { await p.evaluate(() => window.__roadrunner.play(3)); await p.waitForTimeout(16000); },
  gararmor: async (p) => { await p.evaluate(() => window.__gararmor.play(2)); await p.waitForTimeout(12000); },
  reptilesun: async (p) => { await p.evaluate(() => window.__reptilesun.play(1)); await p.waitForTimeout(8000); },
  mammalboom: async (p) => { await p.evaluate(() => window.__mammalboom.play(2)); await p.waitForTimeout(8000); },
  baobab: async (p) => { await p.evaluate(() => window.__baobab.play(3)); await p.waitForTimeout(14400); },
  molerat: async (p) => { await p.evaluate(() => window.__molerat.play(3)); await p.waitForTimeout(9000); },
  pandathumb: async (p) => { await p.evaluate(() => window.__pandathumb.play(4)); await p.waitForTimeout(12000); },
  foxjump: async (p) => { await p.evaluate(() => { document.querySelector('.tabs')?.scrollIntoView(); window.__foxjump.play(4); }); await p.waitForTimeout(12000); },
  skunkspray: async (p) => { await p.evaluate(() => window.__skunkspray.play(2)); await p.waitForFunction(() => window.__skunkspray.cg.s.lastSpray?.mode === 'mist', null, { timeout: 30000 }); await p.waitForTimeout(250); },
  laetoli: async (p) => { await p.evaluate(() => window.__laetoli.play(4)); await p.waitForTimeout(13000); },
  knapfire: async (p) => { await p.evaluate(() => window.__knapfire.play(3)); await p.waitForTimeout(12000); },
  neanderkin: async (p) => { await p.evaluate(() => window.__neanderkin.play(4)); await p.waitForTimeout(12000); },
  bronzeage: async (p) => { await p.evaluate(() => window.__bronzeage.play(1)); await p.waitForTimeout(2500); },
  robocar: async (p) => { await p.evaluate(() => window.__robocar.play(2)); await p.waitForFunction(() => window.__robocar.dg.s.S > 150, null, { timeout: 40000 }); await p.evaluate(() => { const r = window.__robocar; r.dg.lockView = true; r.setView('radar'); }); await p.waitForTimeout(400); },
  aiplay: async (p) => { await p.evaluate(() => localStorage.setItem('kidsci-aiplay-levels', '[0,1,2]')); await p.reload(); await p.waitForFunction(() => window.__aiplay); await p.evaluate(() => window.__aiplay.startGame()); await p.waitForTimeout(4200); },
  climb101: async (p) => { await p.evaluate(() => window.__climb101.play(4)); await p.waitForTimeout(16000); },
  wordmagic: async (p) => { await p.evaluate(() => window.__wordmagic.play(2)); await p.waitForTimeout(2600); },
  cmbecho: async (p) => { await p.evaluate(() => window.__cmbecho.play(3)); await p.waitForTimeout(6500); },
  lightday: async (p) => { await p.click('#go'); await p.waitForSelector('.cmd.open', { timeout: 15000 }); await p.click('.cmd[data-cmd=hello]'); await p.waitForTimeout(1500); },
  blackhole: async (p) => { await p.evaluate(() => window.__blackhole.play(3)); await p.waitForTimeout(10500); },
  laserstar: async (p) => { await p.evaluate(() => window.__laserstar.play(3)); await p.waitForTimeout(14000); },
  brainlink: async (p) => { await p.evaluate(() => window.__brainlink.play(3)); await p.waitForFunction(() => window.__brainlink.st.blocks >= 2 && window.__brainlink.st.sig, null, { timeout: 30000 }); await p.waitForTimeout(300); },
  momhero: async (p) => { await p.evaluate(() => window.__momhero.play(2)); await p.waitForTimeout(12000); },
  musclepull: async (p) => { await p.evaluate(() => window.__musclepull.play(3)); await p.waitForTimeout(9000); },
  cellfactory: async (p) => { await p.evaluate(() => window.__cellfactory.play(2, 1)); await p.waitForTimeout(9000); },
  canopyhunt: async (p) => { await p.evaluate(() => window.__canopyhunt.play(2)); await p.waitForTimeout(3200); },
  wingshape: async (p) => { await p.evaluate(() => { const w = window.__wingshape; w.selectLevel(0); w.play(0); }); await p.waitForTimeout(6500); },
  hoverbird: async (p) => { await p.evaluate(() => window.__hoverbird.play(3)); await p.waitForTimeout(9000); },
  skypirate: async (p) => { await p.evaluate(() => window.__skypirate.play(0)); await p.waitForTimeout(9000); },
  hyenaclan: async (p) => { await p.evaluate(() => window.__hyenaclan.play(4)); await p.waitForTimeout(21000); },
  sentinel: async (p) => { await p.evaluate(() => { localStorage.setItem('kidsci-sentinel-levels', '[3,3,0,0,0]'); }); await p.reload(); await p.waitForTimeout(400); await p.evaluate(() => { window.__sentinel.selectLevel(2); window.__sentinel.play(2); }); await p.waitForTimeout(4600); },
  gnutrek: async (p) => { await p.evaluate(() => { const g = window.__gnutrek; g.dbg.speed = 3; g.play(4); }); await p.waitForFunction(() => window.__gnutrek.cg.s.phase === 'cross', null, { timeout: 40000 }); await p.evaluate(() => { window.__gnutrek.dbg.speed = 1; }); await p.waitForTimeout(900); },
  pythonrhino: async (p) => { await p.evaluate(() => window.__pythonrhino.play(3)); await p.waitForTimeout(9000); },
  oldshark: async (p) => { await p.evaluate(() => window.__oldshark.play(3)); await p.waitForTimeout(9000); },
  glowsquid: async (p) => { await p.evaluate(() => { const g = window.__glowsquid; g.hg.lv = 4; g.resetDive(); g.startDive(); g.hg.auto = true; }); await p.waitForTimeout(4000); },
  orcawave: async (p) => { await p.evaluate(() => window.__orcawave.play(4)); await p.waitForTimeout(4300); },
  reefguard: async (p) => { await p.evaluate(() => { const X = window.__reefguard; X.speed = 3; X.play(3); }); await p.waitForTimeout(4500); await p.evaluate(() => { window.__reefguard.speed = 1; }); await p.waitForTimeout(500); },
  fossilbury: async (p) => { await p.evaluate(() => { const F = window.__fossilbury; F.cleared.push(0, 1, 2, 3); F.play(4, 1); }); await p.waitForTimeout(13500); },
  dinoclan: async (p) => { await p.evaluate(() => { const D = window.__dinoclan; D.cleared[0] = 3; D.selectLevel(1); D.start(); }); await p.waitForTimeout(3500); },
  seamonster: async (p) => { await p.evaluate(() => window.__seamonster.play(1)); await p.waitForTimeout(2500); },
  rexhunt: async (p) => { await p.evaluate(() => window.__rexhunt.play(1)); await p.waitForTimeout(2500); },
  beaver: async (p) => { await p.evaluate(() => { const d = window.__beaver.dam; Object.assign(d, { started: true, cells: [2, 2, 2, 1, 0], sticks: 2, armed: true, level: 3.88, bgo: 1 }); d.stars[0] = true; }); await p.waitForTimeout(1500); },
  atmos: async (p) => { await p.evaluate(() => { window.__atmos.selectLevel(0); window.__atmos.play(1); }); await p.waitForFunction(() => window.__atmos.bg.s.t > 11, null, { timeout: 60000 }); await p.waitForTimeout(300); },
  magshield: async (p) => { await p.evaluate(() => window.__magshield.start(1)); await p.waitForTimeout(11500); await p.evaluate(() => { window.__magshield.sh.power = 1; }); await p.waitForTimeout(1200); },
  dinotime: async (p) => { await p.evaluate(() => window.__dinotime.play(0)); await p.waitForTimeout(3500); },
  orbitlife: async (p) => { await p.evaluate(() => { const o = window.__orbitlife; o.setTab('orbit'); [['iss', 'leo'], ['camera', 'leo'], ['gps', 'meo'], ['weather', 'geo'], ['tv', 'geo']].forEach(([s, r]) => o.place(s, r)); }); await p.waitForTimeout(3500); },
  titanoboa: async (p) => { await p.evaluate(() => { const A = window.__titanoboa; A.fo.measured = true; A.goStage('temp'); A.setTemp(32); A.checkTemp(); }); await p.waitForTimeout(2200); },
  apollo: async (p) => { await p.evaluate(() => window.__apollo.act()); await p.waitForTimeout(7700); },
  kingcrab: async (p) => { await p.evaluate(() => window.__kingcrab.play(1)); await p.waitForTimeout(9000); },
  starlight: async (p) => { await p.evaluate(() => { window.__starlight.setBand('infrared'); window.__starlight.play(3); }); await p.waitForTimeout(2300); },
  minimoon: async (p) => { await p.evaluate(() => { localStorage.setItem('kidsci-minimoon-hunt', '{"0":3,"1":3,"2":3,"3":3}'); localStorage.setItem('kidsci-minimoon-fan', 'true'); }); await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => { const m = window.__minimoon; m.selectLevel(4); m.startHunt(); }); for (let i = 0; i < 3; i++) { await p.waitForFunction(() => window.__minimoon.hg.stage === 'night'); await p.evaluate(() => window.__minimoon.hit()); } await p.waitForFunction(() => window.__minimoon.hg.stage === 'night'); await p.evaluate(() => window.__minimoon.hg.clouds.forEach((c) => { c.y = 175; })); await p.waitForTimeout(2500); },
  claw: async (p) => { await p.evaluate(() => window.__claw.play(4)); await p.waitForTimeout(12000); },
  headpres: async (p) => { await p.evaluate(() => window.__headpres.play(4)); await p.waitForTimeout(12500); },
  footpad: async (p) => { await p.evaluate(() => window.__footpad.play(4)); await p.waitForTimeout(12000); },
  stridel: async (p) => { await p.evaluate(() => window.__stridel.play(1)); await p.waitForTimeout(4500); },
  glide: async (p) => { await p.evaluate(() => window.__glide.play(1)); await p.waitForTimeout(4000); },
  pengheat: async (p) => { await p.evaluate(() => window.__pengheat.play(4)); await p.waitForTimeout(12000); },
  snowpaw: async (p) => { await p.evaluate(() => window.__snowpaw.play(4)); await p.waitForTimeout(12000); },
  ensolab: async (p) => { await p.evaluate(() => window.__ensolab.play(4)); await p.waitForTimeout(12000); },
  wingcol: async (p) => { await p.evaluate(() => window.__wingcol.play(4)); await p.waitForTimeout(13000); },
  birdtime: async (p) => { await p.evaluate(() => window.__birdtime.play(4)); await p.waitForTimeout(12000); },
  batecho: async (p) => { await p.evaluate(() => window.__batecho.play(4)); await p.waitForTimeout(700); },
  kiwitip: async (p) => { await p.evaluate(() => window.__kiwitip.play(2)); await p.waitForTimeout(6000); },
  slothday: async (p) => { await p.evaluate(() => window.__slothday.play(2)); await p.waitForTimeout(12000); },
  crop: async (p) => { await p.evaluate(() => window.__crop.play(3)); await p.waitForTimeout(14000); },
  antfarm: async (p) => { await p.evaluate(() => window.__antfarm.play(3)); await p.waitForTimeout(12000); },
  pipaback: async (p) => { await p.evaluate(() => window.__pipaback.play(2)); await p.waitForFunction(() => window.__pipaback.cg.s.pred && window.__pipaback.cg.s.pred.st === 'watch', null, { timeout: 25000 }).catch(() => {}); await p.waitForTimeout(800); },
  toucan: async (p) => { await p.evaluate(() => window.__toucan.play(0)); await p.waitForTimeout(6000); },
  seedride: async (p) => { await p.evaluate(() => window.__seedride.play(4)); await p.waitForTimeout(12000); },
  tapwood: async (p) => { await p.evaluate(() => window.__tapwood.play(3)); await p.waitForTimeout(9500); },
  tadpool: async (p) => { await p.evaluate(() => window.__tadpool.play(3)); await p.waitForTimeout(14000); },
  chopsticks: async (p) => { await p.evaluate(() => window.__chopsticks.play(2)); await p.waitForTimeout(7600); },
  angler: async (p) => { await p.evaluate(() => { const A = window.__angler; A.setLight(2); A.moveLure(A.Z.x + 70, A.Z.y - 60); A.spawn('lantern', A.Z.x + 90, A.Z.y - 70); A.spawn('shrimp', A.Z.x + 50, A.Z.y - 40); A.spawn('lantern', A.Z.x + 110, A.Z.y - 30); }); await p.waitForTimeout(2000); },
  sawfish: async (p) => { await p.evaluate(() => window.__sawfish.setTab('hunt')); await p.waitForTimeout(600); await p.evaluate(() => window.__sawfish.aim(0, 85)); await p.waitForTimeout(1200); },
  seasnake: async (p) => { await p.evaluate(() => { const S = window.__seasnake; S.setMap('rain'); const m = S.M.map('rain'); const [mx, my] = S.M.mouthAt(m, m.mouths[0]); for (let k = 1; k <= 4; k++) { S.teleport(-330 + (mx + 330) * k / 5, 250 + (my + 30 - 250) * k / 5); S.rd.flickT = 0; S.flick(); } S.moveTo(mx, my + 4); }); await p.waitForTimeout(6000); },
  cometchase: async (p) => { await p.evaluate(() => { const c = window.__cometchase; c.moveTo(0.35); c.orb.touched = true; }); await p.waitForTimeout(1500); },
  penplanet: async (p) => { await p.evaluate(() => { window.__penplanet.play(1); window.__penplanet.skip(9); }); await p.waitForTimeout(2500); },
  ringrace: async (p) => { await p.evaluate(() => { const r = window.__ringrace; r.setTab('ring'); r.pickRacer('in'); }); await p.waitForTimeout(4500); },
  sunmaze: async (p) => { await p.evaluate(() => window.__sunmaze.fuse()); await p.waitForTimeout(2600); for (let i = 0; i < 6; i++) { await p.evaluate(() => window.__sunmaze.hopOut()); await p.waitForTimeout(700); } await p.waitForTimeout(500); },
  hotplanet: async (p) => { await p.evaluate(() => window.__hotplanet.play(3)); await p.waitForFunction(() => window.__hotplanet.vn.stage === 'alive', null, { timeout: 30000 }); await p.waitForTimeout(1800); },
  marsrover: async (p) => { await p.evaluate(() => localStorage.setItem('kidsci-marsrover-stars', '[3,3,0]')); await p.reload({ waitUntil: 'networkidle' }); await p.waitForFunction(() => window.__marsrover); await p.evaluate(() => { __marsrover.pickLevel(2); __marsrover.program(['L', 'F', 'F', 'F', 'F', 'R', 'F', 'F', 'F', 'L', 'F', 'F', 'R', 'F', 'F', 'F', 'F', 'S']); }); await p.waitForTimeout(1200); },
  moonface: async (p) => { await p.evaluate(() => window.__moonface.play(3)); await p.waitForTimeout(6000); },
  spotid: async (p) => { await p.evaluate(() => { const g = window.__spotid; g.demo(); g.dv.t = 5.2; g.dv.cool = 99; }); await p.waitForTimeout(1200); },
  filter: async (p) => { await p.evaluate(() => { const g = window.__whaleshark; g.moveTo(-40); g.toggleMouth(); }); await p.waitForTimeout(2600); },
  barnacle: async (p) => { await p.evaluate(() => window.__barnacle.toggleDoor()); await p.waitForTimeout(1500); },
  dinotrack: async (p) => { await p.evaluate(() => { const d = window.__dinotrack; d.selectLevel(0); d.startLevel(); d.autoMeasure(); d.startChase(); d.trk.autoRun = true; }); await p.waitForTimeout(4500); },
  zapstorm: async (p) => { await p.evaluate(() => window.__zapstorm.play(0)); await p.waitForTimeout(2600); },
  compass: async (p) => { await p.evaluate(() => window.__compass.play(3)); await p.waitForTimeout(7000); },
  faraday: async (p) => { await p.evaluate(() => window.__faraday.play(2, 30)); await p.waitForTimeout(3000); },
  powertrip: async (p) => { await p.evaluate(() => window.__powertrip.play(2)); await p.waitForTimeout(14000); },
  energyswap: async (p) => { await p.evaluate(() => window.__energyswap.play(1, { charge: 95 })); await p.waitForTimeout(3600); },
  tidespin: async (p) => { await p.evaluate(() => window.__tidespin.play(0)); await p.waitForFunction(() => window.__tidespin.sg.stage === 'fly'); await p.waitForTimeout(350); },
  soundheat: async (p) => { await p.evaluate(() => { const h = window.__soundheat; h.selectLevel(0); h.start(); h.shake(0.5, 2); }); await p.waitForTimeout(3500); },
  machinist: async (p) => { await p.evaluate(() => window.__machinist.play(3)); await p.waitForTimeout(5000); },
  atomlab: async (p) => { await p.evaluate(() => window.__atomlab.play(2)); await p.waitForTimeout(3500); },
  fireworks: async (p) => { await p.evaluate(() => window.__fireworks.showcase()); await p.waitForTimeout(700); },
  matforge: async (p) => { await p.evaluate(() => { __matforge.begin(); for (let i = 0; i < 15; i++) __matforge.setSlot(i, false); __matforge.setHold(true); }); await p.waitForTimeout(1500); },
  reactor: async (p) => { await p.evaluate(() => window.__reactor.play(1)); await p.waitForTimeout(6000); },
  gasrise: async (p) => { await p.evaluate(() => { const g = window.__gasrise; g.play(2); g.speed = 4; }); await p.waitForTimeout(6000); await p.evaluate(() => { window.__gasrise.speed = 1; }); await p.waitForTimeout(800); },
  'solar-system': async (p) => { await p.waitForTimeout(5000); },   // 等 3D 和貼圖載入
  plates: async (p) => { await p.evaluate(() => window.__plates.play(4)); await p.waitForTimeout(9500); },
  seisloc: async (p) => { await p.evaluate(() => { window.__seisloc.play(0); window.__seisloc.fast(2); }); await p.waitForTimeout(6500); },
};
const catalog = (() => { const raw = fs.readFileSync(path.join(root, 'catalog/data.js'), 'utf8'); return JSON.parse(raw.slice(raw.indexOf('['), raw.lastIndexOf(']') + 1)); })();
const pageFile = (slug) => path.join(root, slug === '.' ? '' : slug, 'index.html');
const ogOf = (html) => (html.match(/property="og:image" content="([^"]*)"/) || [])[1] || '';
function missing(redo) {
  const out = [];
  for (const slug of ['.', ...fs.readdirSync(root).filter((d) => !d.startsWith('.') && d !== 'tools' && fs.existsSync(pageFile(d)))]) {
    const html = fs.readFileSync(pageFile(slug), 'utf8');
    if (/http-equiv="refresh"/.test(html)) continue;                       // 只是轉址的頁面
    if (!ogOf(html) || /(logo|science-good-listen)\.png$/.test(ogOf(html)) || (redo && /\/og\.jpg$/.test(ogOf(html)))) out.push(slug);
  }
  return out;
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function info(slug) {
  const c = catalog.find((a) => a.href === `../${slug}/`), x = EXTRA[slug] || {};
  if (!c && !x.title) throw new Error(`${slug}：不在 catalog/data.js 裡，請在 EXTRA 加上標題`);
  return { title: x.title || c.title[0], en: x.en || c.title[1], q: x.q || c.question[0], kicker: x.kicker || TOPIC[c.topic] || '🧪 互動實驗室', icon: x.icon || c.icon || '', url: slug === '.' ? 'lab.kidsci.app' : `lab.kidsci.app/${slug}` };
}
function patchMeta(slug, alt) {
  const f = pageFile(slug), img = `${SITE}/${slug === '.' ? '' : slug + '/'}og.jpg`;
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/\s*<meta (?:property|name)="(?:og:image(?::\w+)?|twitter:image(?::\w+)?|twitter:card)"[^>]*>/g, '');
  const tags = `<meta property="og:image" content="${img}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(alt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${img}">`;
  if (/<meta property="og:title"[^>]*>/.test(h)) h = h.replace(/(<meta property="og:title"[^>]*>)/, `$1${tags}`); else h = h.replace('</head>', `${tags}</head>`);
  h = h.replace(/("image":\s*")https:\/\/lab\.kidsci\.app\/[^"]*(?:logo|science-good-listen)\.png(")/g, `$1${img}$2`);
  fs.writeFileSync(f, h);
}
const args = process.argv.slice(2);
const slugs = args.includes('--all') ? missing(true) : args.includes('--missing') ? missing(false) : args.map((a) => a.replace(/\/$/, '') || '.');
if (!slugs.length) { console.log('用法：node tools/og/make_og.mjs <資料夾…>｜--missing｜--all'); process.exit(1); }
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const ctx = await b.newContext({ viewport: { width: 1200, height: 820 }, deviceScaleFactor: 2, reducedMotion: 'no-preference' });
// 訂閱者專屬的遊戲（vip.js）：拍分享圖時先當作已經輸入過密碼，拍到的是遊戲畫面
{
  const v = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', '..', 'vip.js'), 'utf8');
  const locks = JSON.parse(v.slice(v.indexOf('/*LOCKS:START*/') + 15, v.indexOf('/*LOCKS:END*/')));
  await ctx.addInitScript((u) => { try { localStorage.setItem('kidsci-vip', u); } catch (e) { /* 沒關係 */ } }, JSON.stringify(Object.fromEntries(Object.entries(locks).map(([k, x]) => [k, x.h]))));
}
await ctx.route(/embed\.podcasts\.apple\.com|googletagmanager|google-analytics|open\.spotify\.com/, (r) => r.abort());
// 連不到 jsDelivr 的環境（例如雲端沙盒）：CDN_MIRROR=<放著 node_modules 的資料夾>，就改用本機的套件檔
if (process.env.CDN_MIRROR) await ctx.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\//, (r) => {
  const m = r.request().url().match(/\/npm\/((?:@[^/]+\/)?[^@/]+)@[^/]+\/(.*)$/), f = m && path.join(process.env.CDN_MIRROR, 'node_modules', m[1], m[2].split('?')[0]);
  return f && fs.existsSync(f) ? r.fulfill({ path: f, contentType: 'text/javascript' }) : r.abort();
});
const failed = [];
for (const slug of slugs) {
  const p = await ctx.newPage(); await p.setViewportSize({ width: 1200, height: 820 });
  try {
    const meta = info(slug);
    await p.goto(`${BASE}/${slug === '.' ? '' : slug + '/'}`, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(1200);
    // 沒有專屬準備動作的實驗：有「開始／播放／連續走…」這類主按鈕就先按一下，圖表才不會是空的
    if (!PREP[slug]) {
      const go = p.locator('button:visible').filter({ hasText: /^(▶\s*)?(開始|播放|連續走|走\s*\d+\s*步|放一批|揭輪廓)/ }).first();
      if (await go.count()) { await go.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(3200); }
    }
    if (PREP[slug]) await PREP[slug](p).catch((e) => console.log(`  ${slug}：拍照前的準備沒成功（${e.message.split('\n')[0]}），照原樣拍`));
    // 找最大的畫布／向量圖當主畫面；找不到就拍整個視窗
    const box = await p.evaluate(() => {
      let best = null;
      for (const el of document.querySelectorAll('canvas, svg, .stage, .scene, .viz, figure')) {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        if (r.width < 360 || r.height < 240 || cs.visibility === 'hidden' || cs.display === 'none') continue;
        if (!best || r.width * r.height > best.a) best = { el, a: r.width * r.height };
      }
      if (!best) return null;
      best.el.scrollIntoView({ block: 'center', inline: 'center' });
      const r = best.el.getBoundingClientRect();
      return { x: Math.max(0, r.left), y: Math.max(0, r.top), width: Math.min(innerWidth - Math.max(0, r.left), r.width), height: Math.min(innerHeight - Math.max(0, r.top), r.height) };
    });
    const useBox = box && box.width > 300 && box.height > 200;
    if (!useBox) { await p.setViewportSize({ width: 880, height: 640 }); await p.evaluate(() => scrollTo(0, 0)); }   // 沒有主畫面：把視窗縮小一點，字才看得清楚
    await p.waitForTimeout(350);
    await p.screenshot({ path: dir + 'shot.png', ...(useBox ? { clip: box } : {}) });
    const q = new URLSearchParams({ ...meta, shot: 'shot.png?' + Date.now() });
    await p.setViewportSize({ width: 1200, height: 630 });
    await p.goto(`${BASE}/tools/og/card.html?${q}`, { waitUntil: 'networkidle' });
    await p.waitForFunction(() => document.body.dataset.ready === '1'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: dir + 'card@2x.png' });
    const out = path.join(root, slug === '.' ? '' : slug, 'og.jpg');
    execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").resize((1200,630),Image.LANCZOS).save(sys.argv[2],quality=86,optimize=True,progressive=True)', dir + 'card@2x.png', out]);
    patchMeta(slug, `${meta.title}：${meta.q}`.slice(0, 120));
    console.log(`✓ ${slug}/og.jpg  ${(fs.statSync(out).size / 1024).toFixed(0)} KB${useBox ? '' : '（整個畫面）'}`);
  } catch (e) { failed.push(slug); console.log(`✗ ${slug}：${e.message.split('\n')[0]}`); }
  await p.close();
}
await b.close();
for (const f of ['shot.png', 'card@2x.png']) fs.rmSync(dir + f, { force: true });
if (failed.length) { console.log('沒做成：' + failed.join(' ')); process.exit(1); }
