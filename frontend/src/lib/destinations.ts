import {
  FileDown,
  GitCompareArrows,
  LayoutDashboard,
  Network,
  Radio,
  Table2,
  Upload,
} from "lucide-react";

export const DESTINATIONS = [
  { to: "/analyse", label: "Analyse", icon: Upload, hint: "upload · analyse" },
  { to: "/sessions", label: "Sessions", icon: Table2, hint: "ike · esp tunnels" },
  { to: "/graph", label: "Endpoints", icon: Network, hint: "topology" },
  { to: "/overview", label: "Overview", icon: LayoutDashboard, hint: "posture" },
  { to: "/live", label: "Live", icon: Radio, hint: "realtime" },
  { to: "/compare", label: "Compare", icon: GitCompareArrows, hint: "diff" },
  { to: "/export", label: "Reports", icon: FileDown, hint: "reports" },
] as const;

export const isActive = (pathname: string, to: string) =>
  to === "/" ? pathname === "/" : pathname.startsWith(to);

export function pageTransitionFor(pathname: string, to: string) {
  const currentIndex = DESTINATIONS.findIndex((destination) => isActive(pathname, destination.to));
  const nextIndex = DESTINATIONS.findIndex((destination) => destination.to === to);
  return { types: [currentIndex >= 0 && nextIndex < currentIndex ? "nav-back" : "nav-forward"] };
}
