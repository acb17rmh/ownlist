import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function loadTypeScript(path) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const { renderFeedEmail, emailDocument } = await loadTypeScript("../src/newsletterTemplate.ts");
const { parseFeed } = await loadTypeScript("../src/rss.ts");

const [item] = parseFeed(`<feed xmlns="http://www.w3.org/2005/Atom"><entry>
  <title>Books &amp; &lt;ideas&gt;</title>
  <summary>&lt;p&gt;An &lt;em&gt;excellent&lt;/em&gt; review &amp; more.&lt;/p&gt;</summary>
  <link href="https://example.com/reviews/book/?a=1&amp;b=2" rel="alternate" />
  <id>review-book</id>
</entry></feed>`);

test("Atom content populates the branded email and escapes feed values", () => {
  const { subject, html } = renderFeedEmail(item);
  assert.equal(subject, "New review: Books & <ideas> | What Stayed With Me");
  assert.match(html, /Books &amp; &lt;ideas&gt;/);
  assert.match(html, /An excellent review &amp; more\./);
  assert.match(html, /href="https:\/\/example.com\/reviews\/book\/\?a=1&amp;b=2"/);
  assert.match(html, /Read the full review/);
  assert.match(html, /max-width:480px/);
  assert.doesNotMatch(html, /<ideas>|<em>/);
});

test("Ownlist footer appears once inside the branded document", () => {
  const { html } = renderFeedEmail(item);
  const footer = '<p>Subscribed to the journal. <a href="https://example.com/unsubscribe?t=reader-token">Unsubscribe</a></p>';
  const output = emailDocument(html, footer);
  assert.equal(output.split(footer).length - 1, 1);
  assert.equal(output.split('href="https://example.com/unsubscribe?t=reader-token"').length - 1, 1);
  assert.ok(output.indexOf(footer) < output.indexOf("</body>"));
  assert.match(output, /class="email-footer"[^>]*>\s*<p>Subscribed/);
  assert.doesNotMatch(output, /ownlist-footer|Sent because you subscribed/);
});

test("manual campaign HTML retains its content and receives a footer inside the body", () => {
  for (const html of ["<p>Hello</p>", '<html><body><p>Hello</p></body></html>']) {
    const output = emailDocument(html, "<p>Footer</p>");
    assert.match(output, /<p>Hello<\/p><p>Footer<\/p><\/body>/);
  }
});

test("missing excerpts are omitted and long excerpts stay bounded", () => {
  const missing = renderFeedEmail({ ...item, summary: "" });
  assert.doesNotMatch(missing.html, /<p class="email-summary"|undefined/);
  const long = renderFeedEmail({ ...item, summary: "x".repeat(350) });
  assert.ok(long.html.includes("x".repeat(300) + "…"));
  assert.ok(!long.html.includes("x".repeat(301)));
});
