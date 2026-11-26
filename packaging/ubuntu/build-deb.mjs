import { execFileSync } from "node:child_process";
import {
  chmodSync,
  cpSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const version = "1.0.3";
const stage = join(here, ".stage");
const outDir = join(root, "public/downloads");
const debName = `sif-mapa_${version}_all.deb`;
const out = join(outDir, debName);

rmSync(stage, { recursive: true, force: true });
const opt = join(stage, "opt/sif-mapa");
mkdirSync(opt, { recursive: true });

for (const name of [
  "src",
  "scripts",
  "server",
  "migrations",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "vite.config.ts",
  "vercel.json",
  "eslint.config.mjs",
]) {
  cpSync(join(root, name), join(opt, name), { recursive: true });
}

mkdirSync(join(opt, "public"), { recursive: true });
for (const entry of readdirSync(join(root, "public"))) {
  if (entry === "downloads") continue;
  cpSync(join(root, "public", entry), join(opt, "public", entry), { recursive: true });
}

mkdirSync(join(opt, "packaging/ubuntu"), { recursive: true });
cpSync(join(here, "desktop.mjs"), join(opt, "packaging/ubuntu/desktop.mjs"));

mkdirSync(join(stage, "usr/bin"), { recursive: true });
for (const bin of ["sif-mapa", "sif-mapa-setup"]) {
  const target = join(stage, "usr/bin", bin);
  cpSync(join(here, "bin", bin), target);
  chmodSync(target, 0o755);
}

mkdirSync(join(stage, "usr/share/applications"), { recursive: true });
cpSync(join(here, "sif-mapa.desktop"), join(stage, "usr/share/applications/sif-mapa.desktop"));

mkdirSync(join(stage, "usr/share/icons/hicolor/scalable/apps"), { recursive: true });
cpSync(
  join(root, "public/favicon.svg"),
  join(stage, "usr/share/icons/hicolor/scalable/apps/sif-mapa.svg"),
);

const control = `Package: sif-mapa
Version: ${version}
Section: utils
Priority: optional
Architecture: all
Maintainer: Strategic Intelligence Firm <sifintelligence-repos@users.noreply.github.com>
Depends: nodejs
Homepage: https://github.com/sifintelligence-repos/sif_mapa
Description: SIF Mapa
 Mapa de relaciones de Strategic Intelligence Firm.
 Sin montos, precios ni proyecciones.
`;

mkdirSync(join(stage, "DEBIAN"), { recursive: true });
writeFileSync(join(stage, "DEBIAN/control"), control);
cpSync(join(here, "postinst"), join(stage, "DEBIAN/postinst"));
chmodSync(join(stage, "DEBIAN/postinst"), 0o755);

function openForInstall(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const info = statSync(path);
    if (info.isDirectory()) {
      chmodSync(path, 0o755);
      openForInstall(path);
    } else {
      const executable = (info.mode & 0o111) !== 0;
      chmodSync(path, executable ? 0o755 : 0o644);
    }
  }
}
openForInstall(join(stage, "opt"));
openForInstall(join(stage, "usr"));

mkdirSync(outDir, { recursive: true });
try {
  execFileSync("dpkg-deb", ["--root-owner-group", "--build", stage, out], { stdio: "inherit" });
} catch {
  execFileSync("dpkg-deb", ["--build", stage, out], { stdio: "inherit" });
}
rmSync(stage, { recursive: true, force: true });
console.log(out);
