import { createFileRoute } from "@tanstack/react-router";
import GraphPage from "@/views/graph";

export const Route = createFileRoute("/graph")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Endpoints — ShyldX" },
      { name: "description", content: "Interactive graph of VPN peers and the tunnels between them." },
      { property: "og:title", content: "Endpoints — ShyldX" },
      { property: "og:description", content: "Interactive graph of VPN peers and the tunnels between them." },
    ],
  }),
  component: GraphPage,
});
