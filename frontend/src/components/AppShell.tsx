import { Link, useRouterState } from "@tanstack/react-router";
import {
  FileDown,
  GitCompareArrows,
  LayoutDashboard,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Table2,
  Upload,
} from "lucide-react";
import type { ReactNode } from "react";
import { BackendStatus } from "./BackendStatus";
import { useSidebar } from "@/lib/sidebar";
import { ThemeSwitch } from "./ThemeSwitch";
import RotatingText from "./RotatingText";
import { CardSpotlight } from "./ui/card-spotlight";

const DESTINATIONS = [
  { to: "/", label: "Analyse", icon: Upload, hint: "upload · analyse" },
  { to: "/sessions", label: "Sessions", icon: Table2, hint: "ike · esp tunnels" },
  { to: "/graph", label: "Endpoints", icon: Network, hint: "topology" },
  { to: "/overview", label: "Overview", icon: LayoutDashboard, hint: "posture" },
  { to: "/live", label: "Live", icon: Radio, hint: "realtime" },
  { to: "/compare", label: "Compare", icon: GitCompareArrows, hint: "diff" },
  { to: "/export", label: "Reports", icon: FileDown, hint: "reports" },
] as const;

const isActive = (pathname: string, to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-label-tertiary">{children}</p>;
}

function Sidebar({ pathname, open, onToggle }: { pathname: string; open: boolean; onToggle: () => void }) {
  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-separator bg-bezel py-5 transition-[width] duration-300 ease-out lg:flex ${
        open ? "w-60 px-3" : "w-[68px] px-2"
      }`}
    >
      <div className={`flex items-center ${open ? "justify-between px-2" : "justify-center"}`}>
        {open && (
          <p className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap text-[15px] font-semibold">
            <span>ShyldX</span>
            <span className="inline-flex h-[1.9em] w-[7ch] shrink-0 items-baseline overflow-hidden rounded-[0.32em] bg-brand-mark px-[0.34em] py-[0.2em] text-chip-ink">
              <RotatingText
                texts={["Private", "Secure", "Stealth"]}
                effect="blur"
                direction="up"
                highlight={false}
                staggerFrom="first"
                staggerDuration={0.04}
                rotationInterval={2500}
                blur={3}
                splitBy="characters"
                mainClassName="font-semibold"
                splitLevelClassName="overflow-hidden"
              />
            </span>
          </p>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-label-secondary transition-colors hover:bg-surface-raised hover:text-label"
        >
          {open ? (
            <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>
      {open && <div className="mt-8 px-2"><Eyebrow>Workspace</Eyebrow></div>}
      <nav aria-label="Sections" className={`flex flex-col gap-0.5 ${open ? "mt-2" : "mt-8"}`}>
        {DESTINATIONS.map(({ to, label, icon: Icon }) => {
          const active = isActive(pathname, to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              aria-label={open ? undefined : label}
              title={open ? undefined : label}
              className={`flex items-center rounded-lg py-2 text-[13.5px] transition-colors ${
                open ? "gap-2.5 px-2.5" : "justify-center"
              } ${
                active ? "bg-surface-raised font-medium text-label" : "text-label-secondary hover:bg-surface-raised/60 hover:text-label"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-signal" : ""}`} strokeWidth={1.75} />
              {open && label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-3 px-1">
        <div className={`flex items-center ${open ? "justify-end px-1" : "justify-center"}`}>
          <ThemeSwitch className={open ? "text-[11px]" : "text-[8.5px]"} />
        </div>
      </div>
    </aside>
  );
}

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
  const { open, toggle } = useSidebar();

  return (
    <div className="flex min-h-screen bg-ground text-label">
      <Sidebar pathname={pathname} open={open} onToggle={toggle} />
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
