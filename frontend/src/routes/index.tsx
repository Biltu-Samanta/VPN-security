import { createFileRoute } from "@tanstack/react-router";
import CapturePage from "@/views/capture";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ShyldX — IPsec VPN Security Analyzer" },
      {
        name: "description",
        content:
          "Upload an IPsec capture to reconstruct IKE handshakes, score cryptography and flag attacks.",
      },
      { property: "og:title", content: "ShyldX — IPsec VPN Security Analyzer" },
      {
        property: "og:description",
        content:
          "Upload an IPsec capture to reconstruct IKE handshakes, score cryptography and flag attacks.",
      },
    ],
  }),
  component: CapturePage,
});
