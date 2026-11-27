import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HoldButton from "@/components/HoldButton";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => setTimeout(() => callback(performance.now()), 16));
  vi.stubGlobal("cancelAnimationFrame", clearTimeout);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("HoldButton confirmation", () => {
  it("confirms exactly once after the configured 900ms hold", () => {
    const onHold = vi.fn();
    render(<HoldButton holdTime={900} onHold={onHold} />);
    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(899));
    expect(onHold).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onHold).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(100));
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onHold).toHaveBeenCalledTimes(1);
  });
  it("an early release never confirms, even after its old timer expires", () => {
    const onHold = vi.fn();
    render(<HoldButton holdTime={900} onHold={onHold} />);
    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: " " });
    act(() => vi.advanceTimersByTime(500));
    fireEvent.keyUp(button, { key: " " });
    act(() => vi.advanceTimersByTime(1000));
    expect(onHold).not.toHaveBeenCalled();
  });
  it("fires onTap only for a release shorter than 250ms", () => {
    const onTap = vi.fn();
    render(<HoldButton onTap={onTap} />);
    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(249));
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onTap).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(250));
    fireEvent.keyUp(button, { key: "Enter" });
    expect(onTap).toHaveBeenCalledTimes(1);
  });
  it.each(["escape", "blur", "disabled"])("cancels confirmation on %s", reason => {
    const onHold = vi.fn();
    const { rerender } = render(<HoldButton holdTime={900} onHold={onHold} />);
    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(450));
    if (reason === "escape") fireEvent.keyDown(button, { key: "Escape" });
    if (reason === "blur") fireEvent.blur(button);
    if (reason === "disabled") rerender(<HoldButton holdTime={900} disabled onHold={onHold} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(onHold).not.toHaveBeenCalled();
  });
  it("does not confirm after unmount", () => {
    const onHold = vi.fn();
    const { unmount } = render(<HoldButton holdTime={900} onHold={onHold} />);
    fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
    unmount();
    act(() => vi.advanceTimersByTime(1000));
    expect(onHold).not.toHaveBeenCalled();
  });
  it("resets after 1200ms and allows a new confirmation", () => {
    const onHold = vi.fn();
    render(<HoldButton holdTime={900} resetAfter={1200} onHold={onHold} />);
    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(900));
    fireEvent.keyUp(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(1200));
    fireEvent.keyDown(button, { key: "Enter" });
    act(() => vi.advanceTimersByTime(900));
    expect(onHold).toHaveBeenCalledTimes(2);
  });
});