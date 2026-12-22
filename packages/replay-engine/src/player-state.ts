export const PLAYBACK_SPEEDS = [0.5, 1, 1.5, 2, 4] as const;

export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

export type PlaybackStatus = "idle" | "playing" | "paused" | "ended";

export interface PlayerState {
  status: PlaybackStatus;
  currentTimeMs: number;
  durationMs: number;
  speed: PlaybackSpeed;
}

export type PlayerAction =
  | { type: "play" }
  | { type: "pause" }
  | { type: "toggle" }
  | { type: "seek"; timeMs: number }
  | { type: "speed"; speed: PlaybackSpeed }
  | { type: "step"; deltaMs: number }
  | { type: "tick"; elapsedMs: number }
  | { type: "reset"; durationMs?: number };

function clampTime(timeMs: number, durationMs: number): number {
  if (Number.isNaN(timeMs) || durationMs <= 0) return 0;
  return Math.min(Math.max(0, timeMs), durationMs);
}

/**
 * Creates the initial pure playback state for a session of the given duration.
 */
export function createPlayerState(
  durationMs: number,
  speed: PlaybackSpeed = 1
): PlayerState {
  return {
    status: "idle",
    currentTimeMs: 0,
    durationMs: Math.max(0, durationMs),
    speed,
  };
}

/**
 * Pure reducer managing replay playback transitions (play, pause, seek, speed, step, tick).
 */
export function playerReducer(
  state: PlayerState,
  action: PlayerAction
): PlayerState {
  switch (action.type) {
    case "play": {
      if (state.durationMs <= 0) {
        return { ...state, status: "ended", currentTimeMs: 0 };
      }
      const currentTimeMs =
        state.currentTimeMs >= state.durationMs ? 0 : state.currentTimeMs;
      return { ...state, status: "playing", currentTimeMs };
    }

    case "pause": {
      if (state.status !== "playing") return state;
      return { ...state, status: "paused" };
    }

    case "toggle": {
      return state.status === "playing"
        ? playerReducer(state, { type: "pause" })
        : playerReducer(state, { type: "play" });
    }

    case "seek": {
      const nextTime = clampTime(action.timeMs, state.durationMs);
      const nextStatus: PlaybackStatus =
        state.durationMs > 0 && nextTime >= state.durationMs
          ? "ended"
          : state.status === "ended"
            ? "paused"
            : state.status;
      return { ...state, currentTimeMs: nextTime, status: nextStatus };
    }

    case "speed": {
      return { ...state, speed: action.speed };
    }

    case "step": {
      const nextTime = clampTime(state.currentTimeMs + action.deltaMs, state.durationMs);
      let nextStatus = state.status;
      if (state.durationMs > 0 && nextTime >= state.durationMs) {
        nextStatus = "ended";
      } else if (state.status === "ended" && nextTime < state.durationMs) {
        nextStatus = "paused";
      }
      return { ...state, currentTimeMs: nextTime, status: nextStatus };
    }

    case "tick": {
      if (state.status !== "playing") return state;
      const advance = Math.max(0, action.elapsedMs) * state.speed;
      const nextTime = clampTime(state.currentTimeMs + advance, state.durationMs);
      const nextStatus: PlaybackStatus =
        nextTime >= state.durationMs ? "ended" : "playing";
      return { ...state, currentTimeMs: nextTime, status: nextStatus };
    }

    case "reset": {
      const durationMs =
        action.durationMs !== undefined
          ? Math.max(0, action.durationMs)
          : state.durationMs;
      return {
        status: "idle",
        currentTimeMs: 0,
        durationMs,
        speed: state.speed,
      };
    }
  }
}
