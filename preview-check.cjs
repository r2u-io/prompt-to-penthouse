const { chromium } = require("playwright");
const assert = require("node:assert");
(async () => {
  let b = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1100, height: 740 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto(process.env.URL || "http://127.0.0.1:8832/");
    await p.waitForTimeout(2400);
    assert.deepEqual(errors, []);
    assert(
      await p.evaluate(() => !!scene.environment?.image && !!scene.background),
      "photographic environment lighting",
    );
    assert.match(await p.getAttribute("input", "placeholder"), /floors/);
    assert(
      await p.evaluate(() =>
        tower.children
          .at(-1)
          .children.some((m) =>
            m.material?.map?.image?.src?.includes("wood_floor_deck"),
          ),
      ),
      "wood deck texture",
    );
    await p.screenshot({ path: "tower.jpg" });
    const motion = await p.evaluate(() => {
      const start = camera.fov;
      document.querySelector("#inside").click();
      draw(fly + 50);
      let first = camera.fov;
      draw(fly + 850);
      return [start, first, camera.fov];
    });
    console.log("FOV", motion);
    assert(
      motion[1] - motion[0] < 1 && motion[2] > motion[1] && motion[2] < 63,
    );
    await p.waitForTimeout(2100);
    await p.click("#deck");
    await p.waitForTimeout(2400);
    await p.screenshot({ path: "deck.jpg" });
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
    for (const floors of [3, 24]) {
      await p.fill("input", `${floors} floors, no pool`);
      await p.press("input", "Enter");
      await p.waitForTimeout(2100);
      assert(!(await p.innerText("output")).includes("Pool"));
      await p.screenshot({ path: `phone${floors}.jpg` });
    }
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await b.close();
  }
})();
