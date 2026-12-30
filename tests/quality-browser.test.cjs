/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const base = process.env.QUALITY_BASE_URL;
const slug = "business-system-go-live-checklist";

test("mobile release checklist to quality chat preserves article while editing, without a live submission", {
  skip: !base, timeout: 90000,
}, async () => {
  assert.ok(["localhost","127.0.0.1"].includes(new URL(base).hostname), "local fixture only");
  const browser = await chromium.launch({ channel: process.env.QUALITY_BROWSER_CHANNEL || "msedge" });
  try {
    const page = await browser.newPage({ viewport: {width: 390, height: 844}, serviceWorkers: "block" });
    const requests = [];
    await page.route("**/api/contact*", route => {
      requests.push(route.request().postDataJSON());
      return route.fulfill({json: {ok:true}});
    });
    const width = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const shot = async name => {
      if (process.env.QUALITY_SCREENSHOTS) await page.screenshot({ path: process.env.QUALITY_SCREENSHOTS + "/" + name + ".png" });
    };
    await page.goto(base + "/knowledge/" + slug);
    await width();
    await page.locator(".knowledge-check").click();
    await page.waitForURL(/service\/system-quality/);
    assert.equal(new URL(page.url()).searchParams.get("knowledge"),slug);
    await page.locator(".quality-choices").scrollIntoViewIfNeeded();
    await width();
    await shot("choices");
    await page.getByRole("link",{name:/納品・本番公開/}).first().click();
    await page.waitForURL(/contact\?/);
    const field = page.locator("#chat-answer");
    await field.waitFor();
    assert.match(await field.inputValue(),/本番/);
    await width();
    await shot("chat");
    const next = () => page.getByRole("button",{name:"次へ"}).click();
    await field.fill("内容をすべて変更しました");
    await next();
    await page.getByRole("button",{name:"スキップ"}).click();
    await field.fill("テスト");
    await next();
    await field.fill("sample@example.com");
    await next();
    await page.getByRole("button",{name:"スキップ"}).click();
    await page.getByRole("checkbox").check();
    await page.getByRole("button",{name:"この内容で送信する"}).click();
    await page.getByText(/送信が完了/).waitFor();
    assert.equal(requests.length,1);
    assert.equal(requests[0].message,"内容をすべて変更しました");
    assert.equal(requests[0].category,"system-quality");
    assert.deepEqual(requests[0].attribution,{origin:slug,via:"service"});
    await page.setViewportSize({width:1366,height:850});
    await page.goto(base + "/knowledge");
    await page.locator(".knowledge-check").click();
    await page.locator(".quality-choices").waitFor();
    assert.equal(new URL(page.url()).searchParams.get("from"),"knowledge");
    await shot("desktop");
    await page.goto(base + "/service/system-quality");
    await page.locator(".quality-cost").click();
    await field.waitFor();
    assert.match(await field.inputValue(),/費用/);
    await page.goto(base + "/contact");
    assert.ok(await page.getByRole("button",{ name:"業務システムの品質診断" }).isVisible());
  } finally { await browser.close(); }
});
