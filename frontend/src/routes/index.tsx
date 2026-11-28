import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "ShyldX — Know your VPN. Prove its security." },
      { name: "description", content: "ShyldX turns IPsec captures into clear security evidence, from IKE handshakes and attack patterns to encrypted ESP traffic assessment." },
      { property: "og:title", content: "ShyldX — Know your VPN. Prove its security." },
      { property: "og:description", content: "ShyldX turns IPsec captures into clear security evidence, from IKE handshakes and attack patterns to encrypted ESP traffic assessment." },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/analyse" });
  },
});
