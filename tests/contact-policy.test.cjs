/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function load(file, imports) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, { exports, TextEncoder, console, require: name => imports[name] || require(name) });
  return exports;
}

test("company contact details never publish the CMS phone or legacy email", async () => {
  const wrapper = ({ children }) => React.createElement("div", null, children);
  const link = ({ href, children }) => React.createElement("a", { href }, children);
  const image = () => null;
  const { default: AboutPage } = load("src/app/about/page.tsx", {
    "next/link": { default: link }, "next/image": { default: image },
    "@/components/about/MissionProjection": { MissionProjection: () => null },
    "@/components/ui/Button": { Button: link },
    "@/components/ui/Container": { Container: wrapper },
    "@/components/ui/Section": { Section: wrapper },
    "@/lib/company-positioning": load("src/lib/company-positioning.ts", {}),
    "@/lib/messaging": load("src/lib/messaging.ts", {}),
    "@/lib/content": { getCompanyProfile: async () => ({ name: "Acoru合同会社", phone: "090-0000-0000", email: "legacy@example.com" }) },
  });
  const html = renderToStaticMarkup(await AboutPage());
  assert.ok(!html.includes("090-0000-0000") && !html.includes("legacy@example.com"));
  assert.ok(!html.includes("TEL:"));
  assert.ok(html.includes('href="/contact"') && html.includes("お問い合わせフォーム"));
  assert.ok(html.includes('href="mailto:support@acoru.jp"'));
});

function loadChat() {
  return load("src/app/contact/ContactChat.tsx", {
    "@vercel/analytics": { track() {} },
    "@/components/brand/acoru-mark": load("src/components/brand/acoru-mark.ts", {}),
    "./chat-steps": load("src/app/contact/chat-steps.ts", {}),
  });
}

test("the contact chat asks one question at a time and has no form-shaped fields", () => {
  const { ContactChat } = loadChat();
  const html = renderToStaticMarkup(React.createElement(ContactChat));
  // A form-filling tool finds no name, e-mail, phone or message inputs to fill.
  for (const name of ["personName", "email", "message", "companyName", "phone"]) assert.ok(!html.includes(`name="${name}"`), name);
  assert.ok(!html.includes('type="tel"'));
  assert.match(html, /role="log"/);
  assert.match(html, /まず、ご相談の種類をお選びください/);
  // The hidden decoy is out of sight, out of the tab order and hidden from assistive tech.
  const decoy = html.match(/<div aria-hidden="true"[^>]*-left-\[9999px\][\s\S]*?<\/div>/)?.[0];
  assert.ok(decoy && /name="website"/.test(decoy) && /tabindex="-1"/i.test(decoy) && /autocomplete="off"/i.test(decoy));
});

test("chat steps require a name, an e-mail and a message, and offer the seven inquiry types", () => {
  const chat = load("src/app/contact/chat-steps.ts", {});
  const byId = Object.fromEntries(chat.steps.map((step) => [step.id, step]));
  assert.deepEqual([...chat.steps.map((step) => step.id)], ["category", "message", "companyName", "personName", "email", "referrerName"]);
  assert.deepEqual([...chat.inquiryTypes.map((type) => type.label)], ["業務の困りごと（仕組みの発明）", "新しいサービス・事業の構想（事業の発明）", "業務データ診断", "業務システムの品質診断", "Osasal", "デジタル顧問", "その他"]);
  assert.ok(byId.email.optional === false && byId.personName.optional === false && byId.message.optional === false);
  assert.ok(byId.category.optional && byId.companyName.optional && byId.referrerName.optional);
  assert.equal(chat.validateAnswer(byId.email, ""), "メールアドレスを入力してください。");
  assert.equal(chat.validateAnswer(byId.email, "not-an-address"), "メールアドレスの形式をご確認ください。");
  assert.equal(chat.validateAnswer(byId.email, "test@example.com"), null);
  assert.equal(chat.validateAnswer(byId.companyName, ""), null);
  assert.equal(chat.validateAnswer(byId.category, "unknown"), "ご相談の種類を選び直してください。");
  assert.equal(chat.validateAnswer(byId.referrerName, "x".repeat(201)), "紹介者は200文字以内で入力してください。");
  assert.equal(chat.displayAnswer(byId.category, "ai-nippo"), "Osasal");
  assert.equal(chat.displayAnswer(byId.companyName, ""), "（スキップ）");
  // After editing an earlier answer, the chat returns to the first unanswered question.
  assert.equal(chat.nextStep(new Set(["category", "message"]), 1), 2);
  assert.equal(chat.nextStep(new Set(chat.steps.map((step) => step.id)), 2), chat.steps.length);
  const payload = chat.buildPayload({ ...chat.emptyAnswers, personName: " 山田 ", email: "a@b.jp", message: "相談" }, true, "");
  assert.equal(payload.personName, "山田");
  assert.equal(payload.phone, "");
  assert.equal(payload.website, "");
});

test("submissions that fill the hidden field look accepted but are never stored", async () => {
  const saved = [];
  const { POST } = load("src/app/api/contact/route.ts", {
    "next/server": { NextResponse: { json: (body, options) => Response.json(body, options) } },
    "@/lib/content": { submitContact: async input => { saved.push(input); } },
  });
  const request = body => new Request("https://acoru.jp/api/contact", { method: "POST", body: JSON.stringify(body) });
  const body = { personName: "Test", email: "test@example.com", message: "Test inquiry", privacyAgreed: true };
  for (const website of ["https://spam.example", " x ", 1]) {
    const response = await POST(request({ ...body, website }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  }
  assert.equal(saved.length, 0);
  assert.equal((await POST(request({ ...body, website: "" }))).status, 200);
  assert.equal(saved.length, 1);
});

test("phone-only contact requests are rejected before storage; email requests discard phone", async () => {
  const saved = [];
  const { POST } = load("src/app/api/contact/route.ts", {
    "next/server": { NextResponse: { json: (body, options) => Response.json(body, options) } },
    "@/lib/content": { submitContact: async input => { saved.push(input); } },
  });
  const request = body => new Request("https://acoru.jp/api/contact", { method: "POST", body: JSON.stringify(body) });
  const body = { personName: "Test", phone: "090-0000-0000", message: "Test inquiry", privacyAgreed: true };
  assert.equal((await POST(request(body))).status, 400);
  assert.equal(saved.length, 0);
  assert.equal((await POST(request({ ...body, email: "test@example.com" }))).status, 200);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].email, "test@example.com");
  assert.equal(saved[0].phone, "");
});

test("referrer names are kept at the top of the stored message", async () => {
  const saved = [];
  const { POST } = load("src/app/api/contact/route.ts", {
    "next/server": { NextResponse: { json: (body, options) => Response.json(body, options) } },
    "@/lib/content": { submitContact: async input => { saved.push(input); } },
  });
  const request = body => new Request("https://acoru.jp/api/contact", { method: "POST", body: JSON.stringify(body) });
  const body = { personName: "Test", email: "test@example.com", message: "Test inquiry", privacyAgreed: true };
  assert.equal((await POST(request({ ...body, referrerName: "札幌商事 山田様" }))).status, 200);
  assert.equal(saved[0].message, "【紹介者】札幌商事 山田様\n\nTest inquiry");
  assert.equal((await POST(request(body))).status, 200);
  assert.equal(saved[1].message, "Test inquiry");
  assert.equal((await POST(request({ ...body, referrerName: "x".repeat(201) }))).status, 400);
  assert.equal(saved.length, 2);
});
