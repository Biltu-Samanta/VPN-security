import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { getRouter } from "@/router";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("opens the capture console for / instead of a landing page", async () => {
    const router = createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ["/"] }),
      context: { queryClient: new QueryClient() },
    });

    await router.load();

    expect(router.state.location.pathname).toBe("/analyse");
  });

  it("keeps capture analysis available at /analyse", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/analyse");

    expect(matches.at(-1)?.routeId).toBe("/analyse");
  });

  it("keeps every console destination reachable", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    for (const path of ["/sessions", "/graph", "/overview", "/live", "/compare", "/export"]) {
      const last = router.matchRoutes(path).at(-1);
      expect(last?.routeId).not.toBe(rootRouteId);
      expect(last?.routeId).toBe(path);
    }
  });

  it("enables view transitions for page navigation", () => {
    expect(getRouter().options.defaultViewTransition).toBe(true);
  });
});
