import { createFileRoute } from "@tanstack/react-router";
import OverviewPage from "@/views/overview";

export const Route = createFileRoute("/overview")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Overview — ShyldX" },
      { name: "description", content: "Risk distribution, threat matrix and traffic mix for a capture." },
      { property: "og:title", content: "Overview — ShyldX" },
      { property: "og:description", content: "Risk distribution, threat matrix and traffic mix for a capture." },
    ],
  }),
  component: OverviewPage,
});
