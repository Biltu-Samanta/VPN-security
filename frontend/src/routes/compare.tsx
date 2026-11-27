import { createFileRoute } from "@tanstack/react-router";
import ComparePage from "@/views/compare";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Compare Captures — ShyldX" },
      { name: "description", content: "Diff two captures to see added, removed and degraded sessions." },
      { property: "og:title", content: "Compare Captures — ShyldX" },
      { property: "og:description", content: "Diff two captures to see added, removed and degraded sessions." },
    ],
  }),
  component: ComparePage,
});
