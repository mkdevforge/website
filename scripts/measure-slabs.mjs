// Prints the CSS variables that make each tool name fill the same width.
// Needs the site on localhost:4199, Chrome, and `npm i --no-save playwright-core`.
// Paste the output between the "slabs" markers in public/styles.css.
import { chromium } from "playwright-core";

// wd is the font width (50 to 150), wg the weight. A long name needs a narrow width.
const slabs = [
  ["byeslide", "BYESLIDE", 96, 820],
  ["wpf-tools-mcp", "WPF TOOLS MCP", 60, 880],
  ["bbt", "BBT", 150, 620],
  ["agents", "AGENTS", 126, 840],
];
const SIZE = 400;
const PAD = 200;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 6000, height: 900 } });
await page.goto("http://localhost:4199/404.html");
for (const [id, text, wd, wg] of slabs) {
  await page.setContent(
    `<style>@font-face{font-family:A;src:url(http://localhost:4199/assets/fonts/anybody.woff2);font-weight:100 900;font-stretch:50% 150%}
    body{margin:0;background:#fff}div{display:inline-block;padding:${PAD}px}
    span{display:block;font:${wg} ${SIZE}px/1 A;font-stretch:${wd}%;white-space:nowrap}</style><div><span>${text}</span></div>`,
  );
  await page.evaluate(() => document.fonts.ready);
  const png = (await page.locator("div").screenshot()).toString("base64");
  const box = await page.evaluate(async (png) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = new OffscreenCanvas(img.width, img.height).getContext("2d");
    c.drawImage(img, 0, 0);
    const { data, width, height } = c.getImageData(0, 0, img.width, img.height);
    let l = width, r = 0, t = height, b = 0;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (data[(y * width + x) * 4] < 128) {
          if (x < l) l = x;
          if (x > r) r = x;
          if (y < t) t = y;
          if (y > b) b = y;
        }
    return { l, r: r + 1, t, b: b + 1 };
  }, png);
  const em = (n) => (n / SIZE).toFixed(4);
  console.log(
    `.tool-${id} { --wd: ${wd}; --wg: ${wg}; --iw: ${em(box.r - box.l)}; --il: ${em(box.l - PAD)}; --it: ${em(box.t - PAD)}; --ih: ${em(box.b - box.t)}; }`,
  );
}
await browser.close();
