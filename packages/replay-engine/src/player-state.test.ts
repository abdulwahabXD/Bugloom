import { describe, expect, it } from "vitest";
import { createPlayerState, playerReducer } from "./player-state.js";

describe("@bugloom/replay-engine playerReducer", () => {
  it("handles play, pause, toggle, and restart from ended", () => {
    let state = createPlayerState(10_000);
    expect(state.status).toBe("idle");

    state = playerReducer(state, { type: "play" });
    expect(state.status).toBe("playing");

    state = playerReducer(state, { type: "tick", elapsedMs: 4_000 });
    expect(state.currentTimeMs).toBe(4_000);

    state = playerReducer(state, { type: "pause" });
    expect(state.status).toBe("paused");

    // Tick while paused does not advance
    state = playerReducer(state, { type: "tick", elapsedMs: 2_000 });
    expect(state.currentTimeMs).toBe(4_000);

    state = playerReducer(state, { type: "toggle" });
    expect(state.status).toBe("playing");

    state = playerReducer(state, { type: "tick", elapsedMs: 10_000 });
    expect(state.currentTimeMs).toBe(10_000);
    expect(state.status).toBe("ended");

    // Playing from ended restarts at 0
    state = playerReducer(state, { type: "play" });
    expect(state.status).toBe("playing");
    expect(state.currentTimeMs).toBe(0);
  });

  it("clamps seek and step within [0, durationMs] and respects speed", () => {
    let state = createPlayerState(10_000);
    state = playerReducer(state, { type: "speed", speed: 2 });
    state = playerReducer(state, { type: "play" });
    state = playerReducer(state, { type: "tick", elapsedMs: 1_500 });
    expect(state.currentTimeMs).toBe(3_000);

    state = playerReducer(state, { type: "step", deltaMs: 2_500 });
    expect(state.currentTimeMs).toBe(5_500);

    state = playerReducer(state, { type: "step", deltaMs: -10_000 });
    expect(state.currentTimeMs).toBe(0);

    state = playerReducer(state, { type: "seek", timeMs: 99_999 });
    expect(state.currentTimeMs).toBe(10_000);
    expect(state.status).toBe("ended");

    state = playerReducer(state, { type: "seek", timeMs: 2_000 });
    expect(state.currentTimeMs).toBe(2_000);
    expect(state.status).toBe("paused");
  });
});
