import { createFileRoute } from "@tanstack/react-router";
import GraphPage from "@/views/graph";

export const Route = createFileRoute("/graph")({
  head: () => ({
    meta: [
      { title: "Endpoints — ShyldX" },
      {
        name: "description",
        content: "Interactive graph of VPN peers and the tunnels between them.",
      },
      { property: "og:title", content: "Endpoints — ShyldX" },
      {
        property: "og:description",
        content: "Interactive graph of VPN peers and the tunnels between them.",
      },
    ],
  }),
  component: GraphPage,
});
