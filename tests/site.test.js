const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const app = require("../site/app.js");

const site = path.join(__dirname, "..", "site");
const pages = ["index.html", "announcements.html", "resources.html", "feedback.html"];

test("all pages exist and share the same navigation", () => {
  for (const p of pages) {
    const html = fs.readFileSync(path.join(site, p), "utf8");
    for (const target of pages) assert.ok(html.includes(`href="${target}"`), `${p} missing link to ${target}`);
    assert.ok(html.includes('name="viewport"'), `${p} missing viewport meta (responsive)`);
    assert.ok(html.includes('id="build-id"'), `${p} missing build id element`);
  }
});

test("homepage states the purpose of the portal", () => {
  const html = fs.readFileSync(path.join(site, "index.html"), "utf8");
  assert.match(html, /announcements/i);
  assert.match(html, /resources/i);
});

test("version.js defines BUILD_ID", () => {
  const v = fs.readFileSync(path.join(site, "version.js"), "utf8");
  assert.match(v, /window\.BUILD_ID\s*=\s*"[^"]+"/);
});

test("announcement search filters by keyword", () => {
  assert.strictEqual(app.filterAnnouncements(app.ANNOUNCEMENTS, "AGM").length, 1);
  assert.strictEqual(app.filterAnnouncements(app.ANNOUNCEMENTS, "").length, app.ANNOUNCEMENTS.length);
  assert.strictEqual(app.filterAnnouncements(app.ANNOUNCEMENTS, "zzzz").length, 0);
});

test("resource category filter works", () => {
  assert.ok(app.filterResources(app.RESOURCES, "Policies").every(r => r.category === "Policies"));
  assert.strictEqual(app.filterResources(app.RESOURCES, "all").length, app.RESOURCES.length);
});

test("latest announcement is the most recent date", () => {
  assert.strictEqual(app.latestAnnouncement(app.ANNOUNCEMENTS).id, 99);
});

test("feedback validation accepts valid and rejects invalid input", () => {
  assert.deepStrictEqual(app.validateFeedback("Otim", "a@b.com", "This is a long enough message"), []);
  assert.strictEqual(app.validateFeedback("", "bad", "short").length, 3);
});
