#!/usr/bin/env node
/**
 * Responsive and accessibility smoke test against the production preview build.
 *
 * Checks, at mobile and desktop widths:
 *   - the page does not overflow horizontally,
 *   - there is exactly one <h1>,
 *   - interactive controls expose an accessible name,
 *   - the mobile navigation sheet opens.
 */
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const wsDir = readdirSync("node_modules/.pnpm").find((name) => /^ws@/.test(name));
const WebSocket = require(join(process.cwd(), "node_modules/.pnpm", wsDir, "node_modules", "ws"));

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:4317";
const PORT = Number(process.env.SMOKE_CDP_PORT ?? 9400 + (process.pid % 500));
const PROFILE = `/private/var/folders/yt/1ryqll_d3y7802qc2_vfw6km0000gn/T/cdp-a11y-${Date.now()}`;

const chrome = spawn(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${PROFILE}`,
    "--no-first-run",
    "--no-default-browser-check",
    "about:blank",
  ],
  { stdio: "ignore", detached: true },
);

function stopChrome() {
  try {
    process.kill(-chrome.pid, "SIGKILL");
  } catch {
    /* Already gone. */
  }
}
process.on("exit", stopChrome);
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => {
    stopChrome();
    process.exit(1);
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function endpoint() {
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      // Chrome is still starting.
    }
    await sleep(200);
  }
  throw new Error("Chrome debugging endpoint never became ready");
}

const socket = new WebSocket(await endpoint());
await new Promise((resolve, reject) => {
  socket.once("open", resolve);
  socket.once("error", reject);
});

let nextId = 1;
const pending = new Map();
const failures = [];

socket.on("message", (raw) => {
  const message = JSON.parse(String(raw));
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
    return;
  }
  if (message.method === "Runtime.exceptionThrown") {
    failures.push(`exception: ${message.params.exceptionDetails.exception?.description ?? ""}`);
  }
});

function send(method, params = {}) {
  const id = nextId++;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  }
  return result.result.value;
}

function assert(name, condition, detail = "") {
  if (condition) console.log(`PASS  ${name}`);
  else {
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
    failures.push(name);
  }
}

const routes = [
  "/",
  "/learn/foundations/modern-php/php-execution-model",
  "/learn/foundations/composer-ecosystem/autoloading-and-psr",
  "/learn/foundations/laravel-architecture/application-anatomy",
  "/learn/foundations/laravel-fundamentals/routing-and-controllers",
  "/learn/database-api/relational-database/postgres-modeling",
  "/learn/database-api/eloquent/eloquent-models",
  "/learn/database-api/authentication/identity-sessions",
  "/learn/database-api/authorization/gates-policies",
  "/learn/database-api/rest-api-design/resource-modeling",
  "/learn/advanced-architecture/domain-architecture/solid",
  "/labs/api-contract-hardening",
  "/assessments/stage-1-foundations",
  "/project",
  "/reference/php/zend-engine-execution-model",
  "/cheatsheets/php-language",
  "/glossary",
];

const auditScript = `(() => {
  const visible = (el) => Boolean(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  const nameOf = (el) => {
    const labelledBy = el.getAttribute('aria-labelledby');
    const labelledText = labelledBy
      ? labelledBy.split(/\\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' ')
      : '';
    return (
      el.getAttribute('aria-label') ||
      labelledText.trim() ||
      el.getAttribute('title') ||
      el.textContent.trim() ||
      el.getAttribute('alt') ||
      (el.labels && [...el.labels].map((label) => label.textContent.trim()).join(' ')) ||
      el.getAttribute('placeholder') ||
      ''
    ).trim();
  };
  const controls = [...document.querySelectorAll('button, a[href], input, select, textarea, [role="button"]')]
    .filter((el) => visible(el) && !el.closest('[aria-hidden="true"]') && !el.hasAttribute('disabled'));
  const unnamed = controls.filter((el) => !nameOf(el)).map((el) => el.outerHTML.slice(0, 140));
  const images = [...document.querySelectorAll('img')].filter((img) => !img.hasAttribute('alt'));
  return {
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    h1: document.querySelectorAll('h1').length,
    unnamed: unnamed.slice(0, 6),
    unnamedCount: unnamed.length,
    imagesMissingAlt: images.length,
  };
})()`;

await send("Page.enable");
await send("Runtime.enable");

for (const [label, width, height, mobile] of [
  ["mobile", 390, 844, true],
  ["desktop", 1440, 900, false],
]) {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: mobile ? 2 : 1,
    mobile,
  });

  for (const route of routes) {
    await send("Page.navigate", { url: `${BASE}${route}` });
    await sleep(2500);
    const report = await evaluate(auditScript);

    assert(
      `${label} ${route} has no horizontal overflow`,
      report.scrollWidth <= report.clientWidth + 2,
      `${report.scrollWidth} > ${report.clientWidth}`,
    );
    assert(`${label} ${route} has one h1`, report.h1 === 1, `h1 count ${report.h1}`);
    assert(
      `${label} ${route} controls are named`,
      report.unnamedCount === 0,
      `${report.unnamedCount}: ${report.unnamed.join(" | ")}`,
    );
    assert(
      `${label} ${route} images have alt text`,
      report.imagesMissingAlt === 0,
      `${report.imagesMissingAlt} missing`,
    );
  }
}

/* -------------------------- Mobile navigation sheet ------------------------- */

await send("Emulation.setDeviceMetricsOverride", {
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  mobile: true,
});
await send("Page.navigate", { url: `${BASE}/` });
await sleep(2500);
await evaluate(`document.querySelector('[aria-label="Open navigation"]')?.click()`);
await sleep(700);
const sheetOpen = await evaluate(
  `Boolean(document.querySelector('[role="dialog"]')) && /curriculum/i.test(document.body.innerText)`,
);
assert("mobile navigation sheet opens", sheetOpen);

if (failures.length > 0) {
  console.log(`\n${failures.length} failure(s):`);
  for (const failure of failures) console.log(`  ✗ ${failure}`);
  socket.close();
  stopChrome();
  process.exit(1);
}

console.log("\nAll responsive and accessibility checks passed.");
socket.close();
stopChrome();
