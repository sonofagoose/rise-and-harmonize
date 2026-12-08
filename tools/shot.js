const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [src, out, scale] = process.argv.slice(2);
  const svg = fs.readFileSync(src, 'utf8');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 1730 }, deviceScaleFactor: Number(scale) });
  await p.setContent('<body style="margin:0;background:#1f1f1f">' + svg + '</body>');
  await p.screenshot({ path: out });
  await b.close();
})();
