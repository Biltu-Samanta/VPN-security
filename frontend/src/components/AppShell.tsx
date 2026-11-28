import { Link, useRouterState } from "@tanstack/react-router";
import {
  FileDown,
  GitCompareArrows,
  LayoutDashboard,
  Network,
  Radio,
  Table2,
  Upload,
} from "lucide-react";
import type { ReactNode } from "react";
import { AppSidebar } from "./AppSidebar";
import { BackendStatus } from "./BackendStatus";
import { ThemeSwitch } from "./ThemeSwitch";
import { CardSpotlight } from "./ui/card-spotlight";
import { DESTINATIONS, isActive, pageTransitionFor } from "@/lib/destinations";

function MobileNav({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-separator bg-bezel/90 px-1 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-1.5 backdrop-blur-xl lg:hidden"
    >
      {DESTINATIONS.map(({ to, label, icon: Icon }) => {
        const active = isActive(pathname, to);
        return (
          <Link
            key={to}
            to={to}
            viewTransition={pageTransitionFor(pathname, to)}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1 text-[10px] ${active ? "text-signal" : "text-label-tertiary"}`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.75} />
            <span className="truncate">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const dest = DESTINATIONS.find((d) => isActive(pathname, d.to));

  return (
    <div className="flex min-h-screen bg-ground text-label">
      <AppSidebar pathname={pathname} />
      <CardSpotlight data-spotlight-background className="isolate flex min-w-0 flex-1 flex-col gap-4 overflow-hidden rounded-none border-0 bg-ground px-3 pb-24 pt-4 sm:px-5 lg:px-6 lg:pb-6 lg:pt-6 xl:flex-row">
        <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-4">
          <header className="flex items-end justify-between gap-3 px-1">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{dest?.label ?? "ShyldX"}</h1>
            </div>
            <div className="lg:hidden"><ThemeSwitch className="text-[9px] sm:text-[10px]" /></div>
          </header>
          <div className="rounded-xl border border-separator bg-surface px-3 py-2 text-xs lg:hidden">
            <BackendStatus />
          </div>
          <main className="min-h-[60vh] min-w-0 flex-1 overflow-hidden rounded-2xl border border-separator bg-surface">{children}</main>
        </div>
      </CardSpotlight>
      <MobileNav pathname={pathname} />
    </div>
  );
}
