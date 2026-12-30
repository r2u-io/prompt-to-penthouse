const { chromium } = require("playwright");
const assert = require("node:assert");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1100, height: 740 } });
    p.on("pageerror", console.error);
    await p.goto(process.env.URL || "file://" + process.cwd() + "/index.html");
    await p.waitForTimeout(2400);
    await p.screenshot({ path: "tower.jpg" });
    await p.fill("input", "Japandi, 16 andares, piscina e pé-direito duplo");
    await p.press("input", "Enter");
    assert.match(await p.innerText("output"), /16.*Japandi.*6 m.*Pool/i);
    await p.click("#inside");
    await p.waitForTimeout(3200);
    await p.screenshot({ path: "room.jpg" });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.click("#outside");
    await p.waitForTimeout(2600);
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.screenshot({ path: "phone.jpg" });
    console.log("PASS");
  } finally {
    await b.close();
  }
})();
