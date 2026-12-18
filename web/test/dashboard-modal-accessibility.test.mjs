import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const dashboardUrl = new URL("../src/app/dashboard/dashboard-client.tsx", import.meta.url);

test("subscription editor uses the browser's native modal dialog lifecycle", async () => {
  const source = await readFile(dashboardUrl, "utf8");

  assert.match(source, /<dialog\s+ref=\{dialogRef\}/);
  assert.match(source, /dialog\.showModal\(\)/);
  assert.match(source, /if \(dialog\.open\) dialog\.close\(\)/);
  assert.match(source, /onCancel=\{\(event\) => \{ event\.preventDefault\(\); setShowAdd\(false\); \}\}/);
  assert.match(source, /<input name="name" autoFocus/);
  assert.doesNotMatch(source, /role="dialog" aria-modal="true"/);
});

test("subscription editor provides a visible backdrop for the native modal", async () => {
  const cssUrl = new URL("../src/app/dashboard/dashboard.css", import.meta.url);
  const source = await readFile(cssUrl, "utf8");

  assert.match(source, /\.si-modal::backdrop\s*\{[^}]*background:/);
  assert.match(source, /\.si-modal\s*\{[^}]*max-height:90vh/);
});
