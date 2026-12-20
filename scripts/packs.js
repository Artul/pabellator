import { compilePack, extractPack } from "@foundryvtt/foundryvtt-cli";
import fs from "node:fs";
import path from "node:path";

const action = process.argv[2]; // "pack" oder "unpack"
if (!["pack", "unpack"].includes(action)) {
  console.error("Bitte 'pack' oder 'unpack' als Argument angeben.");
  process.exit(1);
}

function makeSafeName(name) {
  return name
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
function transformFolderName(doc) {
  const safeName = makeSafeName(doc.name);
  return `${safeName || doc._id}`;
}
function transformName(doc, context) {
  if (doc._key.startsWith("!folders!")) {
    return;
  }
  const safeName = makeSafeName(doc.name);
  const folderName = context.folder ? `${context.folder}\\` : "";
  return `${folderName}${safeName || doc._id}.json`;
}

// system.json einlesen, um alle definierten Kompendien zu finden
const system = JSON.parse(fs.readFileSync("system.json", "utf-8"));
const packs = system.packs ?? [];

for (const pack of packs) {
  const packName = pack.name;
  const dbDir = pack.path; // z.B. "packs/species"
  const srcDir = path.join("packs", "_source", packName); // z.B. "packs/_source/species"

  if (action === "pack") {
    if (!fs.existsSync(srcDir)) {
      console.log(`Überspringe '${packName}' (kein Quellordner unter ${srcDir})`);
      continue;
    }
    console.log(`Packe '${packName}' -> ${dbDir}`);
    await compilePack(srcDir, dbDir, { log: false, recursive: true });
  } else {
    if (!fs.existsSync(dbDir)) {
      console.log(`Überspringe '${packName}' (keine Datenbank unter ${dbDir})`);
      continue;
    }
    console.log(`Entpacke '${packName}' -> ${srcDir}`);
    // clean: true löscht JSON-Dateien von Items, die in Foundry gelöscht wurden!
    await extractPack(dbDir, srcDir, { log: false, clean: true, folders: true, transformName: transformName, transformFolderName });
  }
}

console.log(`Fertig (${action})!`);
