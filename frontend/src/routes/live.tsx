import { createFileRoute } from "@tanstack/react-router";
import LivePage from "@/views/live";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Live Monitor — ShyldX" },
      { name: "description", content: "Watch IPsec sessions and anomalies stream in from a live capture." },
      { property: "og:title", content: "Live Monitor — ShyldX" },
      { property: "og:description", content: "Watch IPsec sessions and anomalies stream in from a live capture." },
    ],
  }),
  component: LivePage,
});
