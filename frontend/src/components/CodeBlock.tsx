import { useState } from "react";
import { Check, Copy, Download, FileCode2, WrapText } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Content, useCodeWriting } from "@animate-ui/react/primitives/code-block";
import { CopyButton, CopyButtonIcon } from "@animate-ui/react/primitives/buttons/copy";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Presentation only: actions always use the complete, original configuration. */
export function CodeBlock({ code, title, filename, className }: {
  code: string;
  title: string;
  filename: string;
  className?: string;
}) {
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const reducedMotion = useReducedMotion();
  const written = useCodeWriting<HTMLDivElement>(code, {
    writing: !reducedMotion,
    duration: 1200,
    inView: true,
    inViewOnce: true,
  });
  const fullLines = code.replace(/\n$/, "").split("\n");
  const visibleLines = written.code.split("\n");
  const contentClass = cn(
    "col-start-1 row-start-1 min-w-0 overflow-x-auto px-3 py-3 font-mono text-xs leading-6 outline-none focus-visible:ring-1 focus-visible:ring-ring",
    wrap && "whitespace-pre-wrap break-words",
  );

  function download() {
    const url = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function lines(values: string[]) {
    return fullLines.map((_, index) => (
      <span key={index} className="grid min-h-6 grid-cols-[2rem_minmax(0,1fr)] gap-3">
        <span aria-hidden="true" className="select-none text-right text-ink-label-dim">{index + 1}</span>
        <span className="min-w-0">{values[index] || "\n"}</span>
      </span>
    ));
  }

  return (
    <div ref={written.ref} data-testid="config-diff" data-slot="code-block"
      className={cn("ink-panel min-w-0 overflow-hidden rounded-lg border border-separator bg-ink-canvas text-ink-label", className)}>
      <div className="flex min-w-0 items-center gap-2 border-b border-separator px-3 py-2">
        <FileCode2 aria-hidden="true" className="size-4 shrink-0 text-ink-label-dim" />
        <span className="min-w-0 flex-1 truncate text-xs font-medium" title={title}>{title}</span>
        <div className="flex shrink-0 items-center gap-1">
          <Button type="button" variant="ghost" size="icon" className="size-7" title="Wrap lines"
            aria-label="Wrap lines" aria-pressed={wrap} onClick={() => setWrap(!wrap)}><WrapText /></Button>
          <Button type="button" variant="ghost" size="icon" className="size-7" title="Download configuration"
            aria-label="Download configuration" onClick={download}><Download /></Button>
          <CopyButton asChild content={code} delay={2000} onCopiedChange={setCopied}>
            <Button type="button" variant="ghost" size="icon" className="size-7"
              title={copied ? "Copied" : "Copy configuration"} aria-label={copied ? "Copied" : "Copy configuration"}>
              <CopyButtonIcon icon={<Copy />} copiedIcon={<Check />} />
            </Button>
          </CopyButton>
        </div>
      </div>
      <div className="grid min-w-0">
        <pre aria-hidden="true" className={cn(contentClass, "invisible pointer-events-none")}><code>{lines(fullLines)}</code></pre>
        <Content tabIndex={0} aria-label={title} className={contentClass} writing={written.writing} cursor={!reducedMotion}>
          <code>{lines(visibleLines)}</code>
        </Content>
      </div>
      <span aria-live="polite" className="sr-only">{copied ? "Copied" : ""}</span>
    </div>
  );
}