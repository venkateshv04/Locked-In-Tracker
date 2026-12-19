import { chromium } from "playwright";
import assert from "node:assert/strict";
process.env.PORT = "4199";
process.env.PREVIEW_FILE = "preview-smoke-" + Date.now() + ".json";
const { server } = await import("./server.js");
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || undefined,
});
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  page.setDefaultTimeout(3500);
  page.on("pageerror", console.error);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.goto("http://127.0.0.1:4199/");
  await page.locator(".google").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "login.png" });
  await click("Explore demo");
  await page.getByText("Current streak").waitFor();
  if (await page.getByRole("dialog").count()) await click("Close");
  for (const width of [375, 1280, 320, 768]) {
    await page.setViewportSize({ width, height: 850 });
    for (const tab of ["Gym", "Diet", "Progress", "Room", "Home"]) {
      await click(tab);
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (extra) console.log("overflow", width, tab, extra);
    }
    if (width === 375 || width === 1280)
      await page.screenshot({ animations: "disabled", path: width + ".png" });
  }
  await click("Gym");
  await page.getByRole("button", { name: /Monday/ }).click();
  await click("Add exercise");
  await click("Close");
  await click("Diet");
  await click("Daily total");
  await page.getByLabel("Calories").fill("2150");
  await page.getByLabel("Protein (g)").fill("155");
  await click("Finalize day");
  await page.getByText("Nutrition logged", { exact: true }).waitFor();
  await click("Home");
  await page.locator(".row .accent").first().click();
  await page.getByText("25 / 25 pts").waitFor();
  await click("Close");
  await click("Gym");
  if (await page.getByRole("button", { name: "Squat", exact: true }).count()) {
    await click("Squat");
    await page.getByRole("button", { name: /Save workout/ }).click();
    await page.getByText(/Workout logged/).waitFor();
  }
  await click("The 6 AM Club");
  await click("Create room");
  await page.getByLabel("Room name").fill("Approval test");
  await click("Require approval");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Create room" })
    .click();
  await page.getByRole("button", { name: "Approval test" }).waitFor();
  console.log("Browser smoke passed");
} finally {
  await browser.close();
  server.close();
  (await import("node:fs")).unlinkSync(process.env.PREVIEW_FILE);
}
