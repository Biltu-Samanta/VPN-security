import { useRouter } from "@tanstack/react-router";
import { useMemo } from "react";

/** Next-style push(href) on top of TanStack's history, so query strings pass through intact. */
export function useAppRouter() {
  const router = useRouter();
  return useMemo(() => ({ push: (href: string) => router.history.push(href) }), [router]);
}
