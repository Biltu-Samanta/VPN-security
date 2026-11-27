import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode, type PointerEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import "./HoldButton.css";

type Phase = "idle" | "holding" | "done";
type Input = "pointer" | "key" | null;
export interface HoldButtonProps {
  children?: ReactNode;
  doneLabel?: ReactNode;
  icon?: ReactNode;
  doneIcon?: ReactNode;
  backgroundColor?: string;
  fillColor?: string;
  textColor?: string;
  fillTextColor?: string;
  size?: "sm" | "md" | "lg";
  radius?: number;
  fillDirection?: "right" | "up";
  holdTime?: number;
  releaseTime?: number;
  pressScale?: number;
  wave?: boolean;
  waveAmplitude?: number;
  glow?: boolean;
  resetAfter?: number;
  disabled?: boolean;
  onHold?: () => void;
  onTap?: () => void;
  className?: string;
}

// React Bits HoldButton, adapted to the console's Button primitive and tokens.
export default function HoldButton({
  children = "Hold to delete", doneLabel = "Deleted", icon = null, doneIcon = null,
  backgroundColor = "var(--ink-canvas)", fillColor = "var(--severity-critical)",
  textColor = "var(--ink-label)", fillTextColor = "var(--chip-ink)",
  size = "md", radius = 14, fillDirection = "right", holdTime = 2000,
  releaseTime = 200, pressScale = 0.97, wave = true, waveAmplitude = 6,
  glow = true, resetAfter = 1200, disabled = false, onHold, onTap, className = "",
}: HoldButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [input, setInput] = useState<Input>(null);
  const phaseRef = useRef<Phase>("idle");
  const inputRef = useRef<Input>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const gesture = useRef<{ pointerId: number | null; start: number; rect: DOMRect | null }>({ pointerId: null, start: 0, rect: null });
  const timers = useRef<{ complete?: ReturnType<typeof setTimeout>; reset?: ReturnType<typeof setTimeout> }>({});
  const motion = useRef({ raf: 0, p: 0, from: 0, to: 0, start: 0 });
  const hintId = useId();
  const callbacks = useRef({ onHold, onTap });
  callbacks.current = { onHold, onTap };

  function go(next: Phase, kind: Input = null) {
    phaseRef.current = next;
    inputRef.current = kind;
    setPhase(next);
    setInput(kind);
  }
  function clearTimers() {
    clearTimeout(timers.current.complete);
    clearTimeout(timers.current.reset);
  }
  function drive(to: number, duration: number, ease: (t: number) => number) {
    const m = motion.current;
    cancelAnimationFrame(m.raf);
    m.from = m.p;
    m.to = to;
    m.start = performance.now();
    function step(now: number) {
      const t = duration > 0 ? Math.min(1, (now - m.start) / duration) : 1;
      m.p = m.from + (m.to - m.from) * ease(t);
      buttonRef.current?.style.setProperty("--hb-p", m.p.toFixed(4));
      if (t < 1) { m.raf = requestAnimationFrame(step); return; }
      m.raf = 0;
      if (m.to === 1) complete();
    }
    m.raf = requestAnimationFrame(step);
  }
  function complete() {
    if (phaseRef.current !== "holding" || performance.now() - gesture.current.start < holdTime) return;
    clearTimers();
    cancelAnimationFrame(motion.current.raf);
    motion.current.p = 1;
    buttonRef.current?.style.setProperty("--hb-p", "1");
    go("done", inputRef.current);
    if (resetAfter > 0) {
      timers.current.reset = setTimeout(() => {
        go("idle");
        drive(0, releaseTime, t => 1 - Math.pow(1 - t, 3));
      }, resetAfter);
    }
    callbacks.current.onHold?.();
  }
  function begin(kind: Input) {
    if (disabled || phaseRef.current !== "idle" || !buttonRef.current) return false;
    clearTimers();
    gesture.current.start = performance.now();
    gesture.current.rect = buttonRef.current.getBoundingClientRect();
    go("holding", kind);
    drive(1, holdTime, t => t);
    timers.current.complete = setTimeout(complete, holdTime);
    return true;
  }
  function release({ drifted = false } = {}) {
    if (phaseRef.current !== "holding") return;
    const held = performance.now() - gesture.current.start;
    clearTimers();
    go("idle");
    drive(0, releaseTime, t => 1 - Math.pow(1 - t, 3));
    if (!drifted && held < 250) callbacks.current.onTap?.();
  }
  const releaseRef = useRef(release);
  releaseRef.current = release;
  function endPointer(e: PointerEvent<HTMLButtonElement>, options?: { drifted: boolean }) {
    if (e.pointerId !== gesture.current.pointerId) return;
    gesture.current.pointerId = null;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    } catch { /* The browser may already have released capture. */ }
    release(options);
  }
  function pointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || !e.isPrimary || gesture.current.pointerId !== null || !begin("pointer")) return;
    gesture.current.pointerId = e.pointerId;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* Capture is optional. */ }
  }
  function pointerMove(e: PointerEvent<HTMLButtonElement>) {
    const r = gesture.current.rect;
    if (e.pointerId !== gesture.current.pointerId || !r) return;
    if (e.clientX < r.left - 10 || e.clientX > r.right + 10 || e.clientY < r.top - 10 || e.clientY > r.bottom + 10) endPointer(e, { drifted: true });
  }
  function keyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "Escape") { release({ drifted: true }); return; }
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat) begin("key");
    }
  }

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;
    const measure = () => {
      button.style.setProperty("--hb-w", `${button.offsetWidth}px`);
      button.style.setProperty("--hb-h", `${button.offsetHeight}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(button);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (phase !== "holding") return;
    const cancel = () => { gesture.current.pointerId = null; releaseRef.current({ drifted: true }); };
    const visibility = () => { if (document.hidden) cancel(); };
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [phase]);
  useEffect(() => {
    if (disabled) releaseRef.current({ drifted: true });
  }, [disabled]);
  useEffect(() => {
    const t = timers.current;
    const m = motion.current;
    return () => {
      clearTimeout(t.complete);
      clearTimeout(t.reset);
      cancelAnimationFrame(m.raf);
    };
  }, []);

  const labels = <>
    <span className="hold-button__idle" aria-hidden={phase === "done"}>
      {icon && <span className="hold-button__icon">{icon}</span>}{children}
    </span>
    <span className="hold-button__done" aria-hidden={phase !== "done"}>
      {doneIcon && <span className="hold-button__icon">{doneIcon}</span>}{doneLabel}
    </span>
  </>;
  const variables = {
    "--hb-radius": `${radius}px`, "--hb-bg": backgroundColor, "--hb-fill": fillColor,
    "--hb-text": textColor, "--hb-fill-text": fillTextColor, "--hb-hold": `${holdTime}ms`,
    "--hb-cycles": holdTime / 1100, "--hb-release": `${releaseTime}ms`,
    "--hb-press": pressScale, "--hb-wave": `${wave ? waveAmplitude : 0}px`,
  } as CSSProperties;
  return <Button
    ref={buttonRef} type="button" disabled={disabled}
    className={`hold-button hold-button--${size} ${className}`}
    data-phase={phase} data-input={input ?? undefined} data-direction={fillDirection}
    data-glow={glow ? "true" : undefined} aria-labelledby={`${hintId}-label`} aria-describedby={hintId} style={variables}
    onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={e => endPointer(e)}
    onPointerCancel={e => endPointer(e, { drifted: true })}
    onLostPointerCapture={e => endPointer(e, { drifted: true })}
    onPointerLeave={e => { if (e.pointerType !== "touch") endPointer(e, { drifted: true }); }}
    onKeyDown={keyDown} onKeyUp={e => {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (inputRef.current === "key") release(); }
    }}
    onBlur={() => release({ drifted: true })} onContextMenu={e => e.preventDefault()}
  >
    <span className="hold-button__pulse" aria-hidden="true" />
    <span id={`${hintId}-label`} className="hold-button__label">{labels}</span>
    <span className="hold-button__clip" aria-hidden="true">
      <span className="hold-button__fill"><span className="hold-button__label hold-button__label--fill">{labels}</span></span>
      <span className="hold-button__crest"><span className="hold-button__label hold-button__label--fill">{labels}</span></span>
    </span>
    <span id={hintId} className="hold-button__sr">Press and hold for {Math.round(holdTime / 100) / 10} seconds to confirm</span>
  </Button>;
}