import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AnomalyEvent as Anomaly, JobSummary as Job, VPNSession } from "@/lib/types";

type Point = { i: number; v: number };

function Spark({ data, color }: { data: Point[]; color: string }) {
  const id = `sp-${color.replace(/[^a-z]/gi, "")}`;
  return (
    <ResponsiveContainer width="100%" height={44}>
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.75} fill={`url(#${id})`} isAnimationActive />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function Kpi({ label, value, delta, tone, data, color, wide }: {
  label: string; value: string; delta?: string; tone?: "good" | "bad"; data: Point[]; color: string; wide?: boolean;
}) {
  return (
    <div className={`chart-panel rounded-xl border border-ink-label/15 p-4 ${wide ? "sm:col-span-2 lg:col-span-3" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[length:var(--text-footnote)] text-ink-label-dim">{label}</p>
        {delta && (
          <span className="mono text-[length:var(--text-caption)]" style={{ color: tone === "bad" ? "var(--severity-critical)" : "var(--severity-low)" }}>
            {delta}
          </span>
        )}
      </div>
      <p className="tabular mt-1 text-[length:var(--text-title-2)] font-semibold text-ink-label">{value}</p>
      <div className="mt-2"><Spark data={data} color={color} /></div>
    </div>
  );
}

/** Running series across the capture, in session order. */
function running(sessions: VPNSession[], f: (s: VPNSession) => number, cumulative = false): Point[] {
  let acc = 0;
  return sessions.map((s, i) => {
    acc += f(s);
    return { i, v: cumulative ? acc : f(s) };
  });
}

export function CaptureDashboard({ job, sessions, anomalies }: { job: Job; sessions: VPNSession[]; anomalies: Anomaly[] }) {
  const risk = (s: VPNSession) => s.security_assessment.risk_score;
  const is = (sev: string) => (s: VPNSession) => (s.security_assessment.overall_severity === sev ? 1 : 0);
  const flagged = new Set(anomalies.map((a) => a.session_id));
  const avg = sessions.length ? Math.round(sessions.reduce((n, s) => n + risk(s), 0) / sessions.length) : 0;
  const crit = sessions.filter((s) => is("CRITICAL")(s)).length;
  const high = sessions.filter((s) => is("HIGH")(s)).length;
  const safe = sessions.filter((s) => is("SAFE")(s) || is("LOW")(s)).length;
  const pct = (n: number) => (sessions.length ? `${Math.round((n / sessions.length) * 100)}%` : "0%");
  const timeline = sessions.map((s, i) => ({ i: i + 1, risk: risk(s), avg: 0 }));
  let sum = 0;
  timeline.forEach((p, i) => { sum += p.risk; p.avg = Math.round(sum / (i + 1)); });

  return (
    <div className="mt-5 space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi wide label="Posture score" value={`${job.posture_score}/100`} delta={`avg risk ${avg}`} tone={job.posture_score < 60 ? "bad" : "good"}
          data={running(sessions, (s) => 100 - risk(s))} color="var(--accent)" />
        <Kpi label="Sessions" value={sessions.length.toLocaleString()} delta={`${job.stats.packets.toLocaleString()} pkts`}
          data={running(sessions, () => 1, true)} color="var(--accent)" />
        <Kpi label="Attack indicators" value={String(anomalies.length)} delta={pct(flagged.size)} tone={anomalies.length ? "bad" : "good"}
          data={running(sessions, (s) => (flagged.has(s.session_id) ? 1 : 0), true)} color="var(--severity-critical)" />
        <Kpi label="Critical sessions" value={String(crit)} delta={pct(crit)} tone={crit ? "bad" : "good"}
          data={running(sessions, is("CRITICAL"), true)} color="var(--severity-critical)" />
        <Kpi label="High sessions" value={String(high)} delta={pct(high)} tone={high ? "bad" : "good"}
          data={running(sessions, is("HIGH"), true)} color="var(--severity-high)" />
        <Kpi label="Average risk" value={String(avg)} delta={avg > 50 ? "elevated" : "contained"} tone={avg > 50 ? "bad" : "good"}
          data={running(sessions, risk)} color="var(--severity-medium)" />
        <Kpi label="Low / safe sessions" value={String(safe)} delta={pct(safe)} tone="good"
          data={running(sessions, (s) => is("SAFE")(s) + is("LOW")(s), true)} color="var(--severity-low)" />
      </div>

      <section className="chart-panel rounded-xl border border-ink-label/15 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[length:var(--text-headline)] font-semibold tracking-tight text-ink-label">Risk across the capture</h3>
          <div className="flex gap-4 text-[length:var(--text-caption)] text-ink-label-dim">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: "var(--accent)" }} />session risk</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: "var(--severity-medium)" }} />running average</span>
          </div>
        </div>
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={timeline} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="avgFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--severity-medium)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--severity-medium)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--ink-label)" strokeOpacity={0.1} strokeDasharray="3 4" vertical={false} />
              <XAxis dataKey="i" tick={{ fontSize: 11, fill: "var(--ink-label-dim)" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--ink-label-dim)", fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "var(--ink-canvas)", border: "1px solid color-mix(in oklab, var(--ink-label) 20%, transparent)", borderRadius: 8, fontSize: 12, color: "var(--ink-label)" }}
                labelFormatter={(l) => `Session #${l}`}
              />
              <Area type="monotone" dataKey="risk" stroke="var(--accent)" strokeWidth={2} fill="url(#riskFill)" activeDot={{ r: 4 }} />
              <Area type="monotone" dataKey="avg" stroke="var(--severity-medium)" strokeWidth={2} fill="url(#avgFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
