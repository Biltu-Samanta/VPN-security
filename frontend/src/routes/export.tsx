import { createFileRoute } from "@tanstack/react-router";
import ExportPage from "@/views/export";

export const Route = createFileRoute("/export")({
  head: () => ({
    meta: [
      { title: "Reports — ShyldX" },
      { name: "description", content: "Download executive, technical, JSON and CEF reports." },
      { property: "og:title", content: "Reports — ShyldX" },
      {
        property: "og:description",
        content: "Download executive, technical, JSON and CEF reports.",
      },
    ],
  }),
  component: ExportPage,
});
