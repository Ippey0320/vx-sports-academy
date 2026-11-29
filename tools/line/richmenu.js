// LINEリッチメニュー画像（2500×1686・大）を、サイトと同じ世界観で作る
//   node tools/line/richmenu.js <出力.png>
// レイアウト：上の段いっぱい＝体験を予約／下の段3つ＝GYM先行予約・質問する・料金
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const NM = path.resolve(__dirname, '..', 'node_modules');
const OUT = path.resolve(process.argv[2] || 'richmenu.png');
const LOGO = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(ROOT, 'assets', 'logo.svg')).toString('base64');
function fontCss() {
  let css = '';
  const add = (pkg, file, rename) => {
    let c = fs.readFileSync(path.join(NM, pkg, file), 'utf8');
    if (rename) c = c.replace(/font-family: ?'[^']+'/g, `font-family: '${rename}'`);
    css += c.replace(/url\(\.\/files\//g, `url(https://fonts.local/${pkg}/files/`);
  };
  add('@fontsource-variable/archivo', 'wdth.css', 'Archivo');
  for (const w of [400, 500, 700]) add('@fontsource/noto-sans-jp', `${w}.css`);
  return css;
}
const tile = (en, ja, sub) => `<div class="b"><div class="en">${en}</div><div class="ja">${ja}</div><div class="sub">${sub}</div></div>`;
const html = `<!doctype html><html><head><style>${fontCss()}
*{box-sizing:border-box;margin:0}
body{width:2500px;height:1686px;background:#0a0a0b;color:#fff;font-family:Archivo,'Noto Sans JP',sans-serif;font-feature-settings:"palt";overflow:hidden}
.top{height:843px;display:flex;align-items:center;justify-content:space-between;padding:0 150px;border-bottom:3px solid #2a2a2e;position:relative}
.top .l .en{font-stretch:125%;font-weight:700;font-size:230px;letter-spacing:.04em;line-height:1}
.top .l .line{width:420px;height:14px;background:#d4ff2a;margin:40px 0 44px}
.top .l .ja{font-weight:700;font-size:96px;letter-spacing:.02em}
.top .r{text-align:right}
.top .r .p{font-weight:700;font-size:120px;font-stretch:110%}
.top .r .s{font-size:52px;color:#bdbdc3;margin-top:18px;font-weight:500}
.top .r .go{display:inline-block;margin-top:56px;border:4px solid #fff;border-radius:999px;padding:26px 64px;font-size:56px;font-weight:700}
.bot{height:843px;display:grid;grid-template-columns:repeat(3,1fr)}
.b{padding:0 96px;border-right:3px solid #2a2a2e;display:flex;flex-direction:column;justify-content:center}.b:last-child{border-right:0}
.b .en{font-stretch:125%;font-weight:700;font-size:136px;letter-spacing:.04em;line-height:1}
.b .ja{font-weight:700;font-size:72px;margin-top:64px}
.b .sub{font-size:48px;color:#bdbdc3;margin-top:22px;font-weight:500}
.logo{position:absolute;top:70px;left:150px;height:48px;opacity:.9}
</style></head><body>
<div class="top"><img class="logo" src="${LOGO}" alt="">
  <div class="l"><div class="en">TRIAL</div><div class="line"></div><div class="ja">体験を予約する</div></div>
  <div class="r"><div class="p">¥5,500</div><div class="s">パーソナル体験｜7歳からプロまで</div><div class="go">タップして予約 →</div></div>
</div>
<div class="bot">${tile('CHAT', '質問する', 'ひと言でOK・無料')}${tile('GYM', '先行予約', '西麻布・2027年2月')}${tile('PRICE', '料金・メニュー', 'サッカー・アパレルも')}</div>
</body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2500, height: 1686 } });
  await p.route('https://fonts.local/**', (r) => r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(path.join(NM, decodeURIComponent(new URL(r.request().url()).pathname.slice(1)))) }));
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: OUT, type: OUT.endsWith('.jpg') ? 'jpeg' : 'png', quality: OUT.endsWith('.jpg') ? 92 : undefined });
  await b.close();
  console.log(OUT);
})();
