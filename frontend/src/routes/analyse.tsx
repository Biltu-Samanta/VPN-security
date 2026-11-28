import { createFileRoute } from "@tanstack/react-router";
import CapturePage from "@/views/capture";

export const Route = createFileRoute("/analyse")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Analyse a Capture — ShyldX" },
      { name: "description", content: "Upload an IPsec capture to reconstruct IKE handshakes, score cryptography and flag attacks." },
      { property: "og:title", content: "Analyse a Capture — ShyldX" },
      { property: "og:description", content: "Upload an IPsec capture to reconstruct IKE handshakes, score cryptography and flag attacks." },
    ],
  }),
  component: CapturePage,
});
