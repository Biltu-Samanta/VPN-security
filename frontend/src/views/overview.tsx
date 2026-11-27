
import { useAppRouter as useRouter } from "@/lib/nav";
import { AnomalyList } from "@/components/AnomalyList";
import { CaptureDashboard } from "@/components/charts/CaptureDashboard";
import { FeatureImportance } from "@/components/charts/FeatureImportance";
import { RiskHistogram } from "@/components/charts/RiskHistogram";
import { ThreatMatrix } from "@/components/charts/ThreatMatrix";
import { TrafficMix } from "@/components/charts/TrafficMix";
import { JobPicker } from "@/components/JobPicker";
import { DashboardSkeleton } from "@/components/Skeleton";
import { Toolbar } from "@/components/Toolbar";
import { useSessions } from "@/lib/useSessions";

export default function OverviewPage() {
  const router = useRouter();
  const { job, sessions, anomalies, loading, error } = useSessions();

  return (
    <>
      <Toolbar title="Overview">
        <JobPicker />
      </Toolbar>
      <div className="px-4 py-6 md:px-7">
        {job && (
          <p className="text-[length:var(--text-footnote)] text-label-secondary">
            <span className="mono">{job.capture_file}</span> · {sessions.length} sessions ·{" "}
            {job.stats.packets.toLocaleString()} packets over{" "}
            {Math.round(job.stats.duration_sec).toLocaleString()} s
          </p>
        )}
        {!loading && !error && !job && (
          <p className="py-24 text-center text-[length:var(--text-subhead)] text-label-secondary">
            No capture analysed yet. Upload one on the Analyse page or start a live run.
          </p>
        )}

        {loading && <DashboardSkeleton />}
        {error && (
          <p role="alert" className="py-24 text-center text-[length:var(--text-subhead)] text-critical">
            The capture could not be loaded. {error}
          </p>
        )}

        {!loading && !error && job && (
          <>
            <CaptureDashboard job={job} sessions={sessions} anomalies={anomalies} />

            {anomalies.length > 0 && (
              <section className="mt-6 max-w-4xl">
                <h2 className="mb-3 text-[length:var(--text-subhead)] font-semibold">
                  Attack indicators
                </h2>
                <AnomalyList
                  anomalies={anomalies}
                  jobId={job.job_id}
                  captureAvailable={job.capture_available}
                  compact
                  onSelectSession={(id) =>
                    router.push(`/sessions?session=${encodeURIComponent(id)}`)
                  }
                />
              </section>
            )}

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <RiskHistogram sessions={sessions} />
              <TrafficMix sessions={sessions} />
              <ThreatMatrix sessions={sessions} />
              <FeatureImportance />
            </div>
          </>
        )}
      </div>
    </>
  );
}
