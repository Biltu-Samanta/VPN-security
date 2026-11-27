import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { DashboardSkeleton, GraphSkeleton, SessionListSkeleton } from "@/components/Skeleton";

afterEach(cleanup);

describe("Skeleton loading screens", () => {
  it("announces itself and stands in for four session cards plus the strip", () => {
    render(<SessionListSkeleton />);

    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-busy", "true");
    expect(region).toHaveTextContent("Loading sessions");
    // One card shape per row the table will fill, and no real data behind them.
    expect(region.querySelectorAll('[data-testid="session-row"]')).toHaveLength(0);
    expect(region.querySelectorAll(".skeleton-ink")).toHaveLength(4);
    expect(region.querySelectorAll(".skeleton").length).toBeGreaterThan(30);
  });

  it("can leave the strip out where no strip is ever drawn", () => {
    render(<SessionListSkeleton count={2} spectrum={false} label="Connecting to the live stream" />);

    expect(screen.getByText("Connecting to the live stream")).toBeInTheDocument();
    expect(screen.getByRole("status").querySelectorAll(".skeleton-ink")).toHaveLength(2);
  });

  it("gives the dashboard its metric cards and the chart panel they belong to", () => {
    render(<DashboardSkeleton />);

    const region = screen.getByRole("status");
    expect(region).toHaveTextContent("Loading the capture");
    expect(region.querySelectorAll(".chart-panel")).toHaveLength(8);
  });

  it("draws the peer canvas as a cluster of nodes, not a blank box", () => {
    render(<GraphSkeleton />);

    const region = screen.getByRole("status");
    expect(region).toHaveTextContent("Loading peers");
    expect(region.querySelectorAll(".skeleton")).toHaveLength(6);
  });
});
