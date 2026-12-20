import { execSync, spawn } from "node:child_process";
import path from "node:path";

// 1. Vor dem Start packen
execSync("node scripts/packs.js pack", { stdio: "inherit" });

// 2. Direkter Pfad zur fvtt-cli Executable
const fvttBin = path.resolve(
  "node_modules",
  ".bin",
  process.platform === "win32" ? "fvtt.cmd" : "fvtt"
);

const args = ["launch", ...process.argv.slice(2)];
const foundry = spawn(fvttBin, args, {
  stdio: "inherit",
  shell: process.platform === "win32"
});

let isShuttingDown = false;

// 3. Strg + C abfangen
process.on("SIGINT", () => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log("\nBeende Foundry...");

  if (process.platform === "win32" && foundry.pid) {
    try {
      execSync(`taskkill /pid ${foundry.pid} /T /F`, { stdio: "ignore" });
    } catch {
      // Prozess bereits beendet
    }
  } else {
    foundry.kill("SIGINT");
  }
});

// 4. Synchron warten und sofort entpacken, bevor Yarn den Prozess abräumt
foundry.on("exit", () => {
  console.log("\nFoundry beendet – entpacke Kompendien...");
  execSync("node scripts/packs.js unpack", { stdio: "inherit" });
  console.log("\nKompendien entpackt");
  process.exit(0);
});
