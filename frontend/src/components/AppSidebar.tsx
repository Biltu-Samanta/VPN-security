import { Link } from "@tanstack/react-router";
import {
  Container,
  Gap,
  Highlight,
  Provider,
  TriggerIcon,
  useSidebar as useSidebarState,
} from "@animate-ui/react/primitives/sidebar";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Fragment, type ReactNode } from "react";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DESTINATIONS, isActive, pageTransitionFor } from "@/lib/destinations";
import { useSidebar } from "@/lib/sidebar";
import { ThemeSwitch } from "./ThemeSwitch";
import RotatingText from "./RotatingText";

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-label-tertiary">{children}</p>;
}

function DesktopSidebar({ pathname }: { pathname: string }) {
  const { state, open, toggleSidebar } = useSidebarState();
  const collapsed = state === "collapsed";

  return (
    <>
      {/* Keeps the page content clear of the fixed panel and animates with it. */}
      <Gap className={`hidden lg:block ${open ? "w-60" : "w-[68px]"}`} />
      <Container
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-separator bg-bezel py-5 lg:flex ${
          open ? "w-60 px-3" : "w-[68px] px-2"
        }`}
      >
        <Highlight className="flex min-h-0 flex-1 flex-col">
          <div className={`flex items-center ${open ? "justify-between px-2" : "justify-center"}`}>
            {open && (
              <p className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap text-[17px] font-semibold">
                <span className="font-brand tracking-normal">ShyldX</span>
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
              onClick={toggleSidebar}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-label-secondary transition-colors hover:bg-surface-raised hover:text-label"
            >
              <TriggerIcon
                open={<PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />}
                closed={<PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />}
              />
            </button>
          </div>

          {open && (
            <div className="mt-8 px-2">
              <Eyebrow>Workspace</Eyebrow>
            </div>
          )}

          <TooltipProvider delayDuration={200}>
            <nav aria-label="Sections" className={`flex flex-col gap-0.5 ${open ? "mt-2" : "mt-8"}`}>
              {DESTINATIONS.map(({ to, label, icon: Icon }) => {
                const active = isActive(pathname, to);
                const link = (
                  <Link
                    to={to}
                    viewTransition={pageTransitionFor(pathname, to)}
                    aria-current={active ? "page" : undefined}
                    aria-label={open ? undefined : label}
                    data-sidebar="menu-button"
                    className={`flex items-center rounded-lg py-2 text-[13.5px] transition-colors ${
                      open ? "gap-2.5 px-2.5" : "justify-center"
                    } ${
                      active
                        ? "bg-surface-raised font-medium text-label"
                        : "text-label-secondary hover:bg-surface-raised/60 hover:text-label"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-signal" : ""}`} strokeWidth={1.75} />
                    {open && label}
                  </Link>
                );

                if (!collapsed) {
                  return <Fragment key={to}>{link}</Fragment>;
                }

                return (
                  <Tooltip key={to}>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right">{label}</TooltipContent>
                  </Tooltip>
                );
              })}
            </nav>
          </TooltipProvider>

          <div className="mt-auto flex flex-col gap-3 px-1">
            <div className={`flex items-center ${open ? "justify-end px-1" : "justify-center"}`}>
              <ThemeSwitch className={open ? "text-[11px]" : "text-[8.5px]"} />
            </div>
          </div>
        </Highlight>
      </Container>
    </>
  );
}

export function AppSidebar({ pathname }: { pathname: string }) {
  const { open, setOpen } = useSidebar();

  return (
    <Provider open={open} onOpenChange={setOpen} className="shrink-0">
      <DesktopSidebar pathname={pathname} />
    </Provider>
  );
}
