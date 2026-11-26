import { SEVERITY_COLOR } from "@/lib/severity";
import type { VPNSession } from "@/lib/types";

/** CRITICAL cards are tinted, not badged: the eye finds them scanning the list. */
const ROW_TINT: Partial<Record<string, string>> = {
  CRITICAL: "rgba(255, 69, 58, 0.12)",
  HIGH: "rgba(255, 159, 10, 0.07)",
};

/** One line per measurement, so a card reads top to bottom instead of across. */
const FIELDS: { label: string; field: string; read: (s: VPNSession) => string }[] = [
  { label: "IKE", field: "ike_version", read: (s) => s.ike.version },
  { label: "Encryption", field: "encryption", read: (s) => s.ike.encryption },
  { label: "DH group", field: "dh_group", read: (s) => s.ike.dh_group },
  { label: "PFS", field: "pfs_status", read: (s) => s.ike.pfs_status },
  {
    label: "Traffic",
    field: "traffic_type",
    read: (s) =>
      s.traffic_prediction.model_version === "no-esp-observed"
        ? "no ESP"
        : `${s.traffic_prediction.predicted_type} ${Math.round(s.traffic_prediction.confidence * 100)}%`,
  },
  {
    label: "Findings",
    field: "finding_count",
    read: (s) => String(s.security_assessment.findings.length),
  },
];

/**
 * Sessions as stacked cards: each one states its peers and risk up top, then
 * lists every measurement on its own line. Clicking a card opens the drilldown.
 */
export function SessionTable({
  sessions,
  onSelect,
  selected,
  flagged,
}: {
  sessions: VPNSession[];
  /** Session ids with runtime anomalies against them; they get a marker. */
  flagged?: Set<string>;
  onSelect: (session: VPNSession) => void;
  selected?: string;
}) {
  if (sessions.length === 0) {
    return (
      <p className="px-1 py-16 text-center text-[length:var(--text-subhead)] text-label-secondary">
        No sessions match these filters. Widen them, or analyse another capture.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {sessions.map((session) => {
        const { overall_severity: severity, risk_score } = session.security_assessment;
        const active = session.session_id === selected;
        const attack = flagged?.has(session.session_id);
        return (
          <li key={session.session_id}>
            <div
              data-testid="session-row"
              data-id={session.session_id}
              data-severity={severity}
              role="button"
              tabIndex={0}
              aria-label={`Session ${session.session_id}, ${severity}, risk ${risk_score}`}
              onClick={() => onSelect(session)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(session);
                }
              }}
              style={{
                background: ROW_TINT[severity]
                  ? `linear-gradient(${ROW_TINT[severity]}, ${ROW_TINT[severity]}), var(--ink-canvas)`
                  : "var(--ink-canvas)",
              }}
              className={`cursor-pointer rounded-xl border border-ink-label/15 p-4 text-ink-label transition-colors hover:border-ink-label/35 ${
                active ? "shadow-[inset_0_0_0_1px_var(--ink-label)]" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p
                    title={session.session_id}
                    className="mono truncate text-[length:var(--text-caption)] text-ink-label-dim"
                  >
                    {session.session_id}
                  </p>
                  <p className="mono mt-1 truncate text-[length:var(--text-subhead)]">
                    <span data-field="initiator_ip">{session.initiator_ip || "—"}</span>
                    <span aria-hidden className="mx-1.5 text-ink-label-dim">
                      →
                    </span>
                    <span data-field="responder_ip">{session.responder_ip || "—"}</span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {attack && (
                    <span
                      data-testid="anomaly-flag"
                      title="Runtime anomaly raised against this session"
                      className="rounded bg-[color-mix(in_srgb,var(--severity-critical)_20%,transparent)] px-1.5 py-0.5 text-[length:var(--text-caption)] text-critical"
                    >
                      attack
                    </span>
                  )}
                  {session.ike.aggressive_mode && (
                    <span className="rounded bg-[color-mix(in_srgb,var(--severity-critical)_20%,transparent)] px-1.5 py-0.5 text-[length:var(--text-caption)] text-critical">
                      Aggressive
                    </span>
                  )}
                  <span
                    className="rounded-full px-2 py-0.5 text-[length:var(--text-caption)] font-medium uppercase tracking-wide text-chip-ink"
                    style={{ background: SEVERITY_COLOR[severity] }}
                  >
                    {severity}
                  </span>
                  <span
                    data-field="risk_score"
                    className="tabular text-[length:var(--text-title-3)] font-semibold leading-none"
                  >
                    {risk_score}
                  </span>
                </div>
              </div>

              <dl className="mt-3 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1 border-t border-ink-label/15 pt-3 text-[length:var(--text-footnote)]">
                {FIELDS.map(({ label, field, read }) => (
                  <div key={field} className="contents">
                    <dt className="text-ink-label-dim">{label}</dt>
                    <dd className="mono break-words" data-field={field}>
                      {read(session)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
