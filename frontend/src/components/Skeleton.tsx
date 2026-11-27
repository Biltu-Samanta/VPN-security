import type { CSSProperties } from "react";

/**
 * Skeleton screens: the shape of a panel before its data has arrived.
 *
 * Each skeleton copies the layout of the real content it stands in for, so the
 * page does not jump when the numbers land, and each one names itself to a
 * screen reader instead of leaving the region silent.
 */

type SkeletonProps = {
  className?: string;
  style?: CSSProperties;
};

/** One shimmering block. Always decorative: the label lives on the wrapper. */
export function Skeleton({ className = "", style }: SkeletonProps) {
  return <span aria-hidden className={`skeleton block ${className}`} style={style} />;
}

/** Bar heights for the severity strip, worst to best, in percent of its rail. */
const SPECTRUM_BARS = [
  38, 72, 24, 90, 55, 18, 66, 30, 82, 44, 12, 60, 26, 74, 48, 20, 86, 34, 58, 16, 70, 28, 50,
  40,
];

/** The strip the sessions page shows above its cards. */
function SpectrumSkeleton() {
  return (
    <section className="rounded-xl border border-separator bg-surface-raised p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Skeleton className="h-3 w-44" />
        <Skeleton className="h-3 w-56" />
      </div>
      <div className="flex h-7 items-end gap-[3px]">
        {SPECTRUM_BARS.map((height, i) => (
          <Skeleton
            key={i}
            className="min-w-[4px] max-w-[3.5rem] flex-1 rounded-[4px]"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </section>
  );
}

/** One session card: peers and risk up top, then every measurement on its line. */
function SessionCardSkeleton() {
  return (
    <li>
      <div className="skeleton-ink rounded-xl border border-ink-label/15 bg-ink-canvas p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Skeleton className="h-3 w-40 max-w-full" />
            <Skeleton className="mt-2 h-4 w-60 max-w-full" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-6 w-9" />
          </div>
        </div>
        <div className="mt-3 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1.5 border-t border-ink-label/15 pt-3">
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton
              key={i}
              className={i % 2 === 0 ? "h-3 w-12" : "h-3 w-full max-w-[22rem]"}
            />
          ))}
        </div>
      </div>
    </li>
  );
}

/** The sessions list as it fills in: the strip, then the first cards. */
export function SessionListSkeleton({
  count = 4,
  spectrum = true,
  label = "Loading sessions",
}: {
  /** How many card shapes to show. */
  count?: number;
  /** Whether the severity strip belongs above them. */
  spectrum?: boolean;
  /** What a screen reader is told is happening. */
  label?: string;
}) {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-3">
      <span className="sr-only">{label}</span>
      {spectrum && <SpectrumSkeleton />}
      {Array.from({ length: count }, (_, i) => (
        <SessionCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** One metric card: label and note, the number, then its trend line. */
function KpiSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div
      className={`chart-panel rounded-xl border border-ink-label/15 p-4 ${
        wide ? "sm:col-span-2 lg:col-span-3" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-12" />
      </div>
      <Skeleton className="mt-2 h-7 w-20" />
      <Skeleton className="mt-3 h-11 w-full" />
    </div>
  );
}

/** The Overview dashboard: metric cards, then the risk chart they summarise. */
export function DashboardSkeleton({ label = "Loading the capture" }: { label?: string }) {
  return (
    <div role="status" aria-busy="true" className="mt-5 space-y-4">
      <span className="sr-only">{label}</span>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <KpiSkeleton wide />
        {Array.from({ length: 6 }, (_, i) => (
          <KpiSkeleton key={i} />
        ))}
      </div>
      <div className="chart-panel rounded-xl border border-ink-label/15 p-4 sm:p-5">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="mt-4 h-[240px] w-full" />
      </div>
    </div>
  );
}

/** Peer positions the graph settles into: centre as a percentage of the canvas. */
const GRAPH_NODES = [
  { x: 18, y: 30, size: 72 },
  { x: 29, y: 63, size: 48 },
  { x: 50, y: 48, size: 96 },
  { x: 64, y: 20, size: 40 },
  { x: 71, y: 70, size: 60 },
  { x: 80, y: 38, size: 34 },
];

/** Which peers the graph has been drawn linking, by index into GRAPH_NODES. */
const GRAPH_EDGES: [number, number][] = [
  [0, 2],
  [1, 2],
  [2, 3],
  [2, 4],
  [3, 5],
];

/** The endpoints canvas while its peers are still being counted. */
export function GraphSkeleton({ label = "Loading peers" }: { label?: string }) {
  return (
    <div role="status" aria-busy="true" className="skeleton-ink relative h-full min-h-[320px] w-full">
      <span className="sr-only">{label}</span>
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        {GRAPH_EDGES.map(([a, b], i) => (
          <line
            key={i}
            x1={GRAPH_NODES[a].x}
            y1={GRAPH_NODES[a].y}
            x2={GRAPH_NODES[b].x}
            y2={GRAPH_NODES[b].y}
            style={{ stroke: "var(--skeleton-fill)" }}
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {GRAPH_NODES.map((node, i) => (
        <Skeleton
          key={i}
          className="absolute rounded-full"
          style={{
            width: node.size,
            height: node.size,
            left: `calc(${node.x}% - ${node.size / 2}px)`,
            top: `calc(${node.y}% - ${node.size / 2}px)`,
          }}
        />
      ))}
    </div>
  );
}
