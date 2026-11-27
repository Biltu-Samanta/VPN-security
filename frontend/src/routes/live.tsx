import { createFileRoute } from "@tanstack/react-router";
import LivePage from "@/views/live";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Monitor — ShyldX" },
      {
        name: "description",
        content: "Watch IPsec sessions and anomalies stream in from a live capture.",
      },
      { property: "og:title", content: "Live Monitor — ShyldX" },
      {
        property: "og:description",
        content: "Watch IPsec sessions and anomalies stream in from a live capture.",
      },
    ],
  }),
  component: LivePage,
});
