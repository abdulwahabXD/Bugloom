import { describe, expect, it } from "vitest";
import { listSourceMaps, saveSourceMap } from "../../apps/web/src/lib/sourcemaps";
import { getSupabaseConfig, isSupabaseMode } from "../../apps/web/src/lib/supabase-rest";

describe("Source maps and Supabase config", () => {
  it("stores and lists source maps per project and release", () => {
    const projectId = `proj_sm_${Date.now()}`;
    const saved = saveSourceMap({
      projectId,
      release: "web@1.0.0",
      fileUrl: "https://example.com/assets/app.js",
      map: {
        sources: ["src/index.ts"],
        mappings: "AAAA;AACA",
      },
    });

    expect(saved.release).toBe("web@1.0.0");
    expect(saved.sources).toEqual(["src/index.ts"]);

    const listed = listSourceMaps(projectId);
    expect(listed.length).toBe(1);
  });

  it("defaults to local mode when supabase env vars are absent", () => {
    expect(isSupabaseMode()).toBe(false);
    expect(getSupabaseConfig()).toBeNull();
  });
});
