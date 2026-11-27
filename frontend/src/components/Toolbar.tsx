/** Section header inside the panel: a display title plus its action pills. */
export function Toolbar({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex min-h-[var(--toolbar-height)] flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-[color-mix(in_oklab,var(--ground)_80%,transparent)] px-5 py-3 backdrop-blur-xl md:px-8">
      <div className="flex items-center gap-3">
        <h1 className="text-[length:var(--text-caption)] font-medium uppercase tracking-[0.18em] text-label-secondary">
          {title} controls
        </h1>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </header>
  );
}
