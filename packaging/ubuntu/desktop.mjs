import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { app, BrowserWindow } from "electron";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const port = 4173;
let pageUrl = `http://127.0.0.1:${port}/`;

app.disableHardwareAcceleration();
app.setName("SIF Mapa");

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let server = null;
let log = "";

function page(title, body) {
  const html = `<!doctype html><html><body style="margin:0;background:#F4F3EF;color:#161616;font-family:sans-serif;display:grid;place-items:center;height:100vh;text-align:center"><main style="max-width:36rem;padding:24px"><h1 style="font-size:22px;margin:0 0 8px">${title}</h1><p style="white-space:pre-wrap;line-height:1.4">${body}</p></main></body></html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

function serverUp(url) {
  return fetch(url, { signal: AbortSignal.timeout(1200) })
    .then((res) => res.ok)
    .catch(() => false);
}

function rememberUrl(text) {
  log += text;
  const found = text.match(/https?:\/\/127\.0\.0\.1:\d+\//);
  if (found) pageUrl = found[0];
}

function startServer() {
  server = spawn(
    "npm",
    ["run", "preview", "--", "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
    { cwd: root, detached: true, stdio: ["ignore", "pipe", "pipe"] },
  );
  server.stdout?.on("data", (chunk) => rememberUrl(String(chunk)));
  server.stderr?.on("data", (chunk) => rememberUrl(String(chunk)));
  server.unref();
}

function stopServer() {
  if (!server?.pid) return;
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch {
    try {
      server.kill("SIGTERM");
    } catch {
      /* already gone */
    }
  }
}

async function waitUntilUp() {
  for (let i = 0; i < 90; i += 1) {
    if ((await serverUp(pageUrl)) || (await serverUp(`http://127.0.0.1:${port}/`))) {
      if (await serverUp(pageUrl)) return pageUrl;
      return `http://127.0.0.1:${port}/`;
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return null;
}

async function openWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    title: "SIF Mapa",
    backgroundColor: "#F4F3EF",
    autoHideMenuBar: true,
    show: true,
    webPreferences: { backgroundThrottling: false },
  });
  win.setMenuBarVisibility(false);
  await win.loadURL(page("SIF Mapa", "Abriendo la red…"));
  if (!(await serverUp(pageUrl)) && !(await serverUp(`http://127.0.0.1:${port}/`))) startServer();
  const ready = await waitUntilUp();
  if (!ready) {
    const detail = log.trim().slice(-700) || "El mapa no respondió.";
    await win.loadURL(page("SIF Mapa no pudo abrir la red", detail));
    return;
  }
  await win.loadURL(ready);
  win.on("closed", stopServer);
}

app.whenReady().then(openWindow);
app.on("window-all-closed", () => {
  stopServer();
  app.quit();
});
app.on("before-quit", stopServer);
