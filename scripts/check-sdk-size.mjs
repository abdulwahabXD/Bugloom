import { gzipSync } from "node:zlib";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const sdkDist = join(process.cwd(), "packages", "capture-sdk", "dist", "index.js");
if (!existsSync(sdkDist)) {
  console.error("SDK dist not found. Run npm run build first.");
  process.exit(1);
}

const raw = readFileSync(sdkDist);
const gz = gzipSync(raw);
const kb = (gz.byteLength / 1024).toFixed(2);
console.log(`@bugloom/capture-sdk/dist/index.js gzipped: ${kb} KB (budget: 60.00 KB)`);

if (gz.byteLength > 60 * 1024) {
  console.error("SDK size budget exceeded!");
  process.exit(1);
}
