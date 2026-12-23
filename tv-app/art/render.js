// Renders the launcher banner and icons into app/src/main/res. Run from tv-app/art: node render.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const RES = path.join(__dirname, '../app/src/main/res');
(async () => {
  const b = await chromium.launch();
  for (const [dir, scale] of [['drawable-xhdpi', 1], ['drawable-xxhdpi', 1.5], ['drawable-xxxhdpi', 2]]) {
    const p = await b.newPage({ viewport: { width: 320, height: 180 }, deviceScaleFactor: scale });
    await p.goto('file://' + path.join(__dirname, 'banner.html')); await p.waitForTimeout(300);
    fs.mkdirSync(path.join(RES, dir), { recursive: true }); await p.screenshot({ path: path.join(RES, dir, 'banner.png') }); await p.close();
  }
  const svg = fs.readFileSync(path.join(__dirname, '../../assets/icon.svg'), 'utf8');
  for (const [dir, px] of [['mipmap-mdpi', 48], ['mipmap-hdpi', 72], ['mipmap-xhdpi', 96], ['mipmap-xxhdpi', 144], ['mipmap-xxxhdpi', 192]]) {
    const p = await b.newPage({ viewport: { width: px, height: px } });
    await p.setContent(`<style>html,body{margin:0;background:transparent}</style>${svg.replace('<svg ', `<svg width="${px}" height="${px}" `)}`);
    fs.mkdirSync(path.join(RES, dir), { recursive: true }); await p.screenshot({ path: path.join(RES, dir, 'ic_launcher.png'), omitBackground: true }); await p.close();
  }
  await b.close();
})();
