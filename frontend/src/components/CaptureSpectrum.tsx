import { SEVERITY_COLOR } from "@/lib/severity";
import { sortSessions } from "@/lib/sessions";
import type { Severity, VPNSession } from "@/lib/types";

const ORDER: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "SAFE"];

/**
 * The whole capture as one strip: every session is a segment, ordered worst to
 * best, with a legend of counts so the shape reads before any single card.
 */
export function CaptureSpectrum({
  sessions,
  onSelect,
  selected,
}: {
  sessions: VPNSession[];
  onSelect: (sessionId: string) => void;
  selected?: string;
}) {
  if (sessions.length === 0) return null;
  const ordered = sortSessions(sessions, "risk");
  const counts = new Map<Severity, number>();
  for (const s of sessions) {
    const sev = s.security_assessment.overall_severity;
    counts.set(sev, (counts.get(sev) ?? 0) + 1);
  }

  return (
    <section
      aria-label="Capture severity spectrum"
      className="rounded-xl border border-separator bg-surface-raised p-3 sm:p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="mono text-[length:var(--text-caption)] uppercase tracking-[0.12em] text-label-tertiary">
          Severity spectrum · {sessions.length} sessions
        </p>
        <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {ORDER.filter((sev) => counts.has(sev)).map((sev) => (
            <li key={sev} className="flex items-center gap-1.5 text-[length:var(--text-caption)] text-label-secondary">
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: SEVERITY_COLOR[sev] }} />
              <span className="mono">{sev}</span>
              <span className="tabular font-semibold text-label">{counts.get(sev)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div data-testid="capture-spectrum" className="flex h-7 items-end gap-[3px]">
        {ordered.map((session) => {
          const severity = session.security_assessment.overall_severity;
          const active = session.session_id === selected;
          return (
            <button
              key={session.session_id}
              type="button"
              onClick={() => onSelect(session.session_id)}
              title={`${session.initiator_ip} → ${session.responder_ip} · ${severity} · score ${session.security_assessment.risk_score}`}
              aria-label={`Session ${session.session_id}, ${severity}`}
              aria-pressed={active}
              className="h-full min-w-[4px] max-w-[3.5rem] flex-1 rounded-[4px] transition-all duration-200 hover:-translate-y-0.5 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              style={{
                background: SEVERITY_COLOR[severity],
                opacity: selected && !active ? 0.45 : active ? 1 : 0.85,
                boxShadow: active ? "0 0 0 2px var(--surface-raised), 0 0 0 3.5px var(--label)" : undefined,
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
