import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = path.join(root, "scripts", "optimize-letter-images.py");

const result = spawnSync("python", [script], { cwd: root, stdio: "inherit" });

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
