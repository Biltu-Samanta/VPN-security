import { useEffect, useState } from "react";
import { API_BASE, health } from "@/lib/api";
import type { Health } from "@/lib/types";

type State =
  | { kind: "checking" }
  | { kind: "up"; health: Health }
  | { kind: "down"; why: string; retrying: boolean };

/**
 * A hosted backend (Render's free tier) sleeps between visits, so the first
 * request can take half a minute. Give it a few tries before calling it dead.
 */
const RETRY_DELAYS_MS = [2000, 4000, 8000, 16000, 32000];

/** P4-T1's done criterion: the app says, out loud, whether the backend is there. */
export function BackendStatus() {
  const [state, setState] = useState<State>({ kind: "checking" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const run = (n: number) => {
      health()
        .then((h) => !cancelled && setState({ kind: "up", health: h }))
        .catch((error: Error) => {
          if (cancelled) return;
          const retrying = n < RETRY_DELAYS_MS.length;
          setState({ kind: "down", why: error.message, retrying });
          if (retrying) timer = setTimeout(() => run(n + 1), RETRY_DELAYS_MS[n]);
        });
    };

    if (attempt > 0) setState({ kind: "checking" });
    run(attempt);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [attempt]);

  const dot =
    state.kind === "up"
      ? "var(--severity-low)"
      : state.kind === "down"
        ? "var(--severity-critical)"
        : "var(--label-tertiary)";

  return (
    <div data-testid="backend-status" data-state={state.kind} className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: dot }} />
        <span className="text-[length:var(--text-footnote)] text-label-secondary">
          {state.kind === "checking" && "Connecting to backend"}
          {state.kind === "up" && `Backend ${state.health.version}`}
          {state.kind === "down" &&
            (state.retrying ? "Backend slow to answer" : "Backend unreachable")}
        </span>
        {state.kind === "down" && !state.retrying && (
          <button
            type="button"
            onClick={() => setAttempt((a) => a + 1)}
            className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[length:var(--text-caption)] text-label-secondary transition-colors hover:text-label-primary"
          >
            Retry
          </button>
        )}
      </div>
      <p className="pl-4 text-[length:var(--text-caption)] leading-snug text-label-tertiary">
        {state.kind === "up" &&
          `${state.health.rule_count} rules · model ${
            state.health.model.trained ? state.health.model.model_version : "untrained"
          }${state.health.live.interface_capture ? " · live capture ready" : ""}`}
        {state.kind === "down" &&
          (state.retrying
            ? `Waking it up, one more try in a moment. ${API_BASE}`
            : `Nothing answered at ${API_BASE}. If the service is asleep, open its docs page once, then hit Retry.`)}
      </p>
    </div>
  );
}
