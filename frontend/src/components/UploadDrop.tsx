
import { FolderButton } from "./FolderButton";
import { LoaderSquares } from "./LoaderSquares";
import { useAppRouter as useRouter } from "@/lib/nav";
import { useRef, useState } from "react";
import { ingest } from "@/lib/api";
import { useJobs } from "@/lib/jobs";

type State =
  | { kind: "idle" }
  | { kind: "uploading"; name: string }
  | { kind: "failed"; why: string };

/** P4-T2: drop a pcap, watch it analyse, land on the sessions it produced. */
export function UploadDrop() {
  const router = useRouter();
  const { reload, select } = useJobs();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [over, setOver] = useState(false);

  async function analyse(file: File) {
    setState({ kind: "uploading", name: file.name });
    try {
      const result = await ingest(file);
      await reload();
      select(result.job_id);
      router.push("/sessions");
    } catch (error) {
      setState({ kind: "failed", why: (error as Error).message });
    }
  }

  const busy = state.kind === "uploading";

  return (
    <div className="mx-auto max-w-[62ch]">
      <div
        data-testid="pcap-drop"
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const file = e.dataTransfer.files[0];
          if (file) void analyse(file);
        }}
        className={`rounded-2xl border border-dashed p-6 text-center transition-colors md:p-12 backdrop-blur-xl backdrop-saturate-150 ${
          over
            ? "border-accent bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]"
            : "border-glass-edge bg-glass-tint"
        }`}
      >
        <p className="text-[length:var(--text-title-3)] font-semibold tracking-tight">
          Drop a capture here
        </p>

        <FolderButton
          className="mt-6 text-[11px] sm:text-[13px]"
          title={busy ? "Analysing" : "Choose a capture"}
          subtitle=".pcap · .pcapng · .cap"
          open={over || busy}
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        />

        <input
          ref={inputRef}
          type="file"
          accept=".pcap,.pcapng,.cap"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void analyse(file);
          }}
        />

        {busy && (
          <div data-testid="upload-progress" className="mt-6">
            <LoaderSquares className="text-[11px]" label={`Analysing ${state.name}`} />
            <div className="mt-3 flex items-baseline justify-center gap-2 text-[length:var(--text-footnote)]">
              <span className="text-label-secondary">Reconstructing handshakes</span>
              <span className="mono text-label-tertiary">{state.name}</span>
            </div>
          </div>
        )}
      </div>

      {state.kind === "failed" && (
        <p role="alert" className="mt-5 text-[length:var(--text-subhead)] text-critical">
          That capture could not be analysed. {state.why}
        </p>
      )}

    </div>
  );
}
