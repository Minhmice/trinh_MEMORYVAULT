import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const targets = [
  ".next",
  ".turbo",
  path.join("node_modules", ".cache"),
];

for (const rel of targets) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  fs.rmSync(full, { recursive: true, force: true });
  console.log(`Removed ${rel}`);
}

console.log("Done — Next/Turbopack cache cleared.");
