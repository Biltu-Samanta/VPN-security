import { useRef, useState } from "react";
import { importGatewayState } from "@/lib/api";
import type { GatewayStateResponse } from "@/lib/types";

export function GatewayStatePanel({
  jobId,
  onImported,
}: {
  jobId: string;
  onImported: () => Promise<void> | void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<GatewayStateResponse | null>(null);

  async function submit(payload: File | string) {
    setBusy(true);
    setError(undefined);
    try {
      const res = await importGatewayState(jobId, payload);
      setResult(res);
      await onImported();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div data-testid="gateway-panel" className="mb-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-testid="gateway-toggle"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md border border-separator bg-surface-raised px-2.5 py-1 text-[length:var(--text-caption)] text-label-secondary transition-colors hover:text-label"
        >
          {open ? "Hide gateway drift check" : "Attach gateway state (config drift R21)"}
        </button>
        {result && (
          <span className="text-[length:var(--text-caption)] text-label-secondary">
            Matched {result.matched_sessions}/{result.records} gateway records
            {result.mismatches.length > 0 && (
              <span className="ml-1.5 font-medium text-critical">
                · {result.mismatches.length} drift mismatch
                {result.mismatches.length === 1 ? "" : "es"}
              </span>
            )}
          </span>
        )}
      </div>

      {open && (
        <div className="mt-3 max-w-4xl rounded-xl border border-separator bg-surface-raised p-4">
          <p className="text-[length:var(--text-footnote)] text-label-secondary">
            Paste or upload <span className="mono">swanctl --list-sas</span>,{" "}
            <span className="mono">swanctl --list-conns</span>,{" "}
            <span className="mono">swanctl.conf</span>, or{" "}
            <span className="mono">ip xfrm state</span> output. Fills encrypted IKEv2 mode/PFS/auth
            fields and flags wire-vs-config drift (R21).
          </p>

          <textarea
            data-testid="gateway-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste swanctl.conf or swanctl --list-sas output here..."
            className="mono mt-2.5 w-full rounded-lg border border-separator bg-surface p-2.5 text-[length:var(--text-caption)] text-label placeholder:text-label-tertiary"
          />

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="gateway-submit"
              disabled={busy || !text.trim()}
              onClick={() => void submit(text)}
              className="rounded-lg bg-accent px-3 py-1.5 text-[length:var(--text-caption)] font-medium text-on-accent hover:bg-[var(--accent-pressed)] disabled:opacity-40"
            >
              {busy ? "Checking…" : "Attach & check drift"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="rounded-lg border border-separator bg-surface px-3 py-1.5 text-[length:var(--text-caption)] text-label hover:bg-surface-control disabled:opacity-40"
            >
              Upload file
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".conf,.txt,.log"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void submit(file);
              }}
            />
          </div>

          {error && (
            <p role="alert" className="mt-2.5 text-[length:var(--text-caption)] text-critical">
              Could not import gateway state. {error}
            </p>
          )}

          {result && (
            <div
              data-testid="gateway-result"
              className="mt-3 rounded-lg border border-separator bg-surface p-3 text-[length:var(--text-caption)]"
            >
              <p className="text-label">
                Parsed {result.records} record{result.records === 1 ? "" : "s"} · updated{" "}
                {result.matched_sessions} session{result.matched_sessions === 1 ? "" : "s"}.
                {Object.keys(result.filled).length > 0 &&
                  ` Filled: ${Object.entries(result.filled)
                    .map(([k, v]) => `${k} (${v})`)
                    .join(", ")}.`}
              </p>
              {result.mismatches.length > 0 && (
                <ul className="mt-2 list-disc pl-4 text-critical">
                  {result.mismatches.map((m) => (
                    <li key={m} className="mono">
                      {m}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
