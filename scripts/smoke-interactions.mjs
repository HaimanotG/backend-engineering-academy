#!/usr/bin/env node
/**
 * Interaction smoke test against the production preview build.
 *
 * Launches headless Chrome, drives the app through the Chrome DevTools
 * Protocol and asserts that theme, search and lesson progress work and
 * survive a reload. Node-only; not shipped.
 */
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const wsDir = readdirSync("node_modules/.pnpm").find((name) => /^ws@/.test(name));
if (!wsDir) throw new Error("ws package not found in node_modules/.pnpm");
const WebSocket = require(join(process.cwd(), "node_modules/.pnpm", wsDir, "node_modules", "ws"));

const BASE = process.env.SMOKE_BASE_URL ?? "http://localhost:4317";
const PORT = Number(process.env.SMOKE_CDP_PORT ?? 9200 + (process.pid % 500));
const PROFILE = `/private/var/folders/yt/1ryqll_d3y7802qc2_vfw6km0000gn/T/cdp-interactions-${Date.now()}`;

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
const consoleErrors = [];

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
    const detail = message.params.exceptionDetails;
    failures.push(`exception: ${detail.text} ${detail.exception?.description ?? ""}`.trim());
  }
  if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
    consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" "));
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

async function navigate(path) {
  await send("Page.navigate", { url: `${BASE}${path}` });
  await sleep(2600);
}

async function waitFor(expression, timeout = 6000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await evaluate(expression)) return true;
    await sleep(150);
  }
  return false;
}

function assert(name, condition, detail = "") {
  if (condition) {
    console.log(`PASS  ${name}`);
  } else {
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
    failures.push(name);
  }
}

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");

/* ------------------------------- Theme toggle ------------------------------ */

await navigate("/");
const themeBefore = await evaluate(
  "({ dark: document.documentElement.classList.contains('dark'), stored: JSON.parse(localStorage.getItem('bea:state:v1') ?? '{}').theme ?? null })",
);
await evaluate("document.querySelector('[aria-label=\"Toggle theme\"]').click()");
await sleep(600);
const themeAfter = await evaluate(
  "({ dark: document.documentElement.classList.contains('dark'), stored: JSON.parse(localStorage.getItem('bea:state:v1') ?? '{}').theme ?? null })",
);
assert(
  "theme toggle flips the document theme",
  themeBefore.dark !== themeAfter.dark,
  `${JSON.stringify(themeBefore)} → ${JSON.stringify(themeAfter)}`,
);
assert(
  "theme choice is persisted",
  themeAfter.stored === (themeAfter.dark ? "dark" : "light"),
  String(themeAfter.stored),
);

/* ------------------------------ Command search ----------------------------- */

await evaluate(`
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
`);
await sleep(500);
const dialogOpen = await evaluate("Boolean(document.querySelector('[role=\"dialog\"] [cmdk-input], [role=\"dialog\"] input'))");
assert("⌘K opens the command dialog", dialogOpen);

if (dialogOpen) {
  await evaluate(`
    (() => {
      const input = document.querySelector('[role="dialog"] input');
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'opcache');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })();
  `);
  await sleep(900);
  const searchState = await evaluate(`({
    items: document.querySelectorAll('[role="dialog"] [cmdk-item]').length,
    text: (document.querySelector('[role="dialog"] [cmdk-item]')?.textContent ?? '').slice(0, 80),
  })`);
  assert("search returns result items", searchState.items > 0, JSON.stringify(searchState));
  assert(
    "search finds the execution-model lesson",
    /execution model|Zend|OPcache/i.test(searchState.text),
    searchState.text,
  );
}

/* ---------------------------- Lesson completion ---------------------------- */

await navigate("/learn/foundations/modern-php/type-system");
const lessonLoaded = await waitFor(
  "[...document.querySelectorAll('button')].some((item) => item.textContent.trim() === 'Mark complete')",
);
assert("lesson page renders its completion control", lessonLoaded);

await evaluate(`
  (() => {
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Mark complete');
    button?.click();
  })();
`);
await sleep(700);
const completion = await evaluate(`({
  button: [...document.querySelectorAll('button')].some((item) => item.textContent.trim() === 'Completed'),
  completed: JSON.parse(localStorage.getItem('bea:state:v1') ?? '{}').completedLessons ?? [],
})`);
assert("marking a lesson complete updates the button", completion.button);
assert(
  "completion is persisted with the lesson id",
  Array.isArray(completion.completed) && completion.completed.includes("m01-l02"),
  JSON.stringify(completion.completed),
);

await send("Page.reload");
await sleep(2800);
const afterReload = await evaluate(`({
  completed: JSON.parse(localStorage.getItem('bea:state:v1') ?? '{}').completedLessons ?? [],
  button: [...document.querySelectorAll('button')].some((item) => item.textContent.trim() === 'Completed'),
})`);
assert("completion survives a reload", afterReload.button, JSON.stringify(afterReload.completed));

/* ---------------------------- Assessment flow ------------------------------ */

await navigate("/assessments/stage-1-foundations");
const started = await waitFor(`
  [...document.querySelectorAll('button')].some((item) => item.textContent.trim() === 'Start assessment')
`);
assert("assessment start control is present", started);
await evaluate(`
  (() => {
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Start assessment');
    button?.click();
  })();
`);
await sleep(900);

const answered = await evaluate(`
  (() => {
    const radio = document.querySelector('input[type="radio"]');
    radio?.click();
    return Boolean(radio);
  })();
`);
assert("assessment renders answer controls", answered);
await sleep(400);

const submitted = await evaluate(`
  (() => {
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Submit assessment');
    button?.click();
    return Boolean(button);
  })();
`);
assert("assessment submit control is present", submitted);
await sleep(900);

const result = await evaluate(`({
  text: document.body.innerText,
  attempts: JSON.parse(localStorage.getItem('bea:state:v1') ?? '{}').attempts ?? [],
})`);
assert(
  "submitting the assessment shows a result",
  /Passed|Below pass mark|points/.test(result.text),
  result.text.slice(0, 160),
);
assert(
  "the attempt is persisted",
  Array.isArray(result.attempts) &&
    result.attempts.some((attempt) => attempt.assessmentId === "stage-1-assessment"),
  JSON.stringify(result.attempts?.length ?? 0),
);

/* --------------------------------- Summary -------------------------------- */

if (consoleErrors.length > 0) {
  console.log("Console errors:");
  for (const error of consoleErrors) console.log(`  • ${error}`);
}
if (failures.length > 0) {
  console.log(`\n${failures.length} failure(s):`);
  for (const failure of failures) console.log(`  ✗ ${failure}`);
  socket.close();
  stopChrome();
  process.exit(1);
}

console.log("\nAll interaction checks passed.");
socket.close();
stopChrome();
