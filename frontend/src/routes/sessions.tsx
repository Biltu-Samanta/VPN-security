import { createFileRoute } from "@tanstack/react-router";
import SessionsPage from "@/views/sessions";

export const Route = createFileRoute("/sessions")({
  head: () => ({
    meta: [
      { title: "Sessions — ShyldX" },
      {
        name: "description",
        content: "Every reconstructed IKE/IPsec session with risk, cipher suite and anomalies.",
      },
      { property: "og:title", content: "Sessions — ShyldX" },
      {
        property: "og:description",
        content: "Every reconstructed IKE/IPsec session with risk, cipher suite and anomalies.",
      },
    ],
  }),
  component: SessionsPage,
});
