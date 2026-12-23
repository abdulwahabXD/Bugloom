import { execSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const packages = [
  "@bugloom/event-schema",
  "@bugloom/privacy",
  "@bugloom/shared",
  "@bugloom/ui",
  "@bugloom/capture-sdk",
  "@bugloom/replay-engine",
  "@bugloom/react",
  "@bugloom/nextjs",
];

for (const pkg of packages) {
  console.log(`Building ${pkg}...`);
  execSync(`npm --workspace=${pkg} run build`, {
    cwd: rootDir,
    stdio: "inherit",
  });
}
