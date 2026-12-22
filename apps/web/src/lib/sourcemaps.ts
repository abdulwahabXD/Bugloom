import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export interface SourceMapRecord {
  projectId: string;
  release: string;
  fileUrl: string;
  sources: string[];
  mappingsLength: number;
  uploadedAt: string;
}

function getMapsPath(): string {
  const baseDir =
    process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME
      ? "/tmp"
      : process.cwd();
  return join(baseDir, ".bugloom-data", "sourcemaps.json");
}

function readMaps(): SourceMapRecord[] {
  const path = getMapsPath();
  if (!existsSync(path)) return [];
  try {
    return JSON.parse(readFileSync(path, "utf8")) as SourceMapRecord[];
  } catch {
    return [];
  }
}

export function saveSourceMap(input: {
  projectId: string;
  release: string;
  fileUrl: string;
  map: { sources?: string[]; mappings?: string };
}): SourceMapRecord {
  const maps = readMaps();
  const record: SourceMapRecord = {
    projectId: input.projectId,
    release: input.release,
    fileUrl: input.fileUrl,
    sources: input.map.sources ?? [],
    mappingsLength: input.map.mappings?.length ?? 0,
    uploadedAt: new Date().toISOString(),
  };

  const idx = maps.findIndex(
    (m) =>
      m.projectId === input.projectId &&
      m.release === input.release &&
      m.fileUrl === input.fileUrl
  );
  if (idx >= 0) {
    maps[idx] = record;
  } else {
    maps.push(record);
  }

  const path = getMapsPath();
  const dir = dirname(path);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(path, JSON.stringify(maps, null, 2), "utf8");
  return record;
}

export function listSourceMaps(projectId: string): SourceMapRecord[] {
  return readMaps().filter((m) => m.projectId === projectId);
}
