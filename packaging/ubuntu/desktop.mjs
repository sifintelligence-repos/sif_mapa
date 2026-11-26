import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { app, BrowserWindow, dialog } from "electron";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const port = 4173;
const url = `http://127.0.0.1:${port}/`;

app.setName("SIF Mapa");

if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let server = null;

function serverUp() {
  return fetch(url).then((res) => res.ok).catch(() => false);
}

function startServer() {
  server = spawn(
    "npm",
    ["run", "preview", "--", "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
    { cwd: root, detached: true, stdio: "ignore" },
  );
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
  for (let i = 0; i < 80; i += 1) {
    if (await serverUp()) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("no respondió");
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
    show: false,
  });
  win.setMenuBarVisibility(false);
  win.once("ready-to-show", () => win.show());
  await win.loadURL(url);
  win.on("closed", () => {
    stopServer();
  });
}

app.whenReady().then(async () => {
  try {
    if (!(await serverUp())) startServer();
    await waitUntilUp();
    await openWindow();
  } catch {
    dialog.showErrorBox(
      "SIF Mapa",
      "No se pudo abrir la aplicación. En una terminal ejecutá: sif-mapa-setup",
    );
    stopServer();
    app.quit();
  }
});

app.on("window-all-closed", () => {
  stopServer();
  app.quit();
});

app.on("before-quit", stopServer);
