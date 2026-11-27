import { useCallback, useEffect, useState } from "react";
import { Toolbar } from "@/components/Toolbar";
import { JobPicker } from "@/components/JobPicker";
import { captureUrl, listAudit, requestReport, verifyAudit, type ReportType } from "@/lib/api";
import { useJobs } from "@/lib/jobs";
import type { AuditEntry, AuditVerifyResponse } from "@/lib/types";

const REPORTS: { type: ReportType; title: string; note: string }[] = [
  {
    type: "executive",
    title: "Executive report",
    note: "One or two pages of PDF: the score, the worst findings, what to do about them.",
  },
  {
    type: "technical",
    title: "Technical report",
    note: "Every session, every finding with its standard and CVE, runtime anomalies with their evidence frames, and the vendor config diffs.",
  },
  {
    type: "json",
    title: "JSON export",
    note: "The canonical session records, each carrying the anomalies raised against it.",
  },
  {
    type: "cef",
    title: "CEF export",
    note: "Common Event Format for a SIEM: one event per finding, one per anomaly.",
  },
];

type Status = Record<string, { state: "building" | "ready" | "failed"; detail: string }>;

export default function ExportPage() {
  const { current, jobs } = useJobs();
  const jobId = current?.job_id ?? "";
  const [status, setStatus] = useState<Status>({});
  const [auditCheck, setAuditCheck] = useState<AuditVerifyResponse | null>(null);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [auditError, setAuditError] = useState<string>();
  const [verifying, setVerifying] = useState(false);

  const loadAudit = useCallback(async () => {
    setVerifying(true);
    setAuditError(undefined);
    try {
      const [verifyRes, entries] = await Promise.all([
        verifyAudit(),
        listAudit(jobId || undefined),
      ]);
      setAuditCheck(verifyRes);
      setAuditEntries(entries);
    } catch (error) {
      setAuditError((error as Error).message);
    } finally {
      setVerifying(false);
    }
  }, [jobId]);

  useEffect(() => {
    void loadAudit();
  }, [loadAudit]);

  async function build(type: ReportType) {
    setStatus((s) => ({ ...s, [type]: { state: "building", detail: "" } }));
    try {
      const url = await requestReport(jobId, type);
      setStatus((s) => ({ ...s, [type]: { state: "ready", detail: url } }));
      window.open(url, "_blank", "noopener");
    } catch (error) {
      setStatus((s) => ({ ...s, [type]: { state: "failed", detail: (error as Error).message } }));
    }
  }

  return (
    <>
      <Toolbar title="Reports">
        <JobPicker />
      </Toolbar>
      <div className="px-4 py-6 md:px-7">
        {jobs.length === 0 ? (
          <p className="py-24 text-center text-[length:var(--text-subhead)] text-label-secondary">
            Nothing to export yet. Analyse a capture first.
          </p>
        ) : (
          <>
            <p className="text-[length:var(--text-footnote)] text-label-secondary">
              Reports cover the capture selected above:{" "}
              <span className="mono">{current?.capture_file}</span> · {current?.session_count}{" "}
              sessions · {current?.anomaly_count} anomalies.
            </p>

            <ul className="mt-6 grid max-w-4xl gap-4 md:grid-cols-2">
              {REPORTS.map(({ type, title, note }) => {
                const current = status[type];
                return (
                  <li
                    key={type}
                    className="flex flex-col rounded-xl border border-separator bg-surface p-5"
                  >
                    <h3 className="text-[length:var(--text-headline)] font-semibold tracking-tight">
                      {title}
                    </h3>
                    <p className="mt-1 text-[length:var(--text-footnote)] text-label-secondary">
                      {note}
                    </p>
                    <button
                      type="button"
                      data-testid={`export-${type}`}
                      disabled={current?.state === "building"}
                      onClick={() => void build(type)}
                      className="mt-4 self-start rounded-lg bg-accent px-3.5 py-1.5 text-[length:var(--text-footnote)] font-medium text-on-accent hover:bg-[var(--accent-pressed)] disabled:opacity-40"
                    >
                      {current?.state === "building" ? "Building" : "Build and download"}
                    </button>
                    {current?.state === "ready" && (
                      <a
                        data-testid={`download-${type}`}
                        href={current.detail}
                        target="_blank"
                        rel="noopener"
                        className="mt-2 text-[length:var(--text-caption)] text-accent hover:underline"
                      >
                        Download again
                      </a>
                    )}
                    {current?.state === "failed" && (
                      <p
                        role="alert"
                        className="mt-2 text-[length:var(--text-caption)] text-critical"
                      >
                        {title} could not be built. {current.detail}
                      </p>
                    )}
                  </li>
                );
              })}
              {current?.capture_available && (
                <li className="flex flex-col rounded-xl border border-separator bg-surface p-5">
                  <h3 className="text-[length:var(--text-headline)] font-semibold tracking-tight">
                    Original capture
                  </h3>
                  <p className="mt-1 text-[length:var(--text-footnote)] text-label-secondary">
                    The exact pcap this job analysed. Every evidence frame number in the reports
                    indexes into this file — open it in Wireshark to verify.
                  </p>
                  <a
                    data-testid="export-capture"
                    href={captureUrl(jobId)}
                    className="mt-4 self-start rounded-lg border border-separator bg-surface-raised px-3.5 py-1.5 text-[length:var(--text-footnote)] font-medium text-label hover:bg-surface-control"
                  >
                    Download capture
                  </a>
                </li>
              )}
            </ul>
          </>
        )}

        <section
          data-testid="audit-panel"
          className="mt-8 max-w-4xl rounded-xl border border-separator bg-surface p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[length:var(--text-headline)] font-semibold tracking-tight">
                Forensic audit chain
              </h3>
              <p className="mt-0.5 text-[length:var(--text-footnote)] text-label-secondary">
                Hash-chained ledger of every stored capture and analysis digest.
              </p>
            </div>
            <button
              type="button"
              data-testid="verify-audit"
              disabled={verifying}
              onClick={() => void loadAudit()}
              className="rounded-lg border border-separator bg-surface-raised px-3 py-1.5 text-[length:var(--text-caption)] font-medium text-label hover:bg-surface-control disabled:opacity-40"
            >
              {verifying ? "Verifying…" : "Verify integrity"}
            </button>
          </div>

          {auditError && (
            <p role="alert" className="mt-3 text-[length:var(--text-caption)] text-critical">
              Could not verify audit log. {auditError}
            </p>
          )}

          {auditCheck && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[length:var(--text-caption)]">
              <span
                data-testid="audit-status"
                className={`mono font-medium ${auditCheck.ok ? "text-safe" : "text-critical"}`}
              >
                {auditCheck.ok ? "Chain verified" : "Integrity mismatch"}
              </span>
              <span className="text-label-secondary">
                {auditCheck.entries} entr{auditCheck.entries === 1 ? "y" : "ies"}
              </span>
              <span className="mono text-label-tertiary">
                head {auditCheck.head_hash.slice(0, 12)}…
              </span>
              {auditCheck.tampered_jobs.length > 0 && (
                <span className="mono text-critical">
                  tampered: {auditCheck.tampered_jobs.join(", ")}
                </span>
              )}
            </div>
          )}

          {auditEntries.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1.5 border-t border-separator pt-3 text-[length:var(--text-caption)]">
              {auditEntries.slice(-5).map((entry) => (
                <li key={entry.seq} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="mono text-label-secondary">
                    #{entry.seq} · {entry.job_id.slice(0, 8)}
                  </span>
                  <span className="mono text-label-tertiary">
                    analysis {entry.analysis_sha256.slice(0, 12)}…
                    {entry.capture_sha256 ? ` · pcap ${entry.capture_sha256.slice(0, 12)}…` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
