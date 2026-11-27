import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import RotatingText from "@/components/RotatingText";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("RotatingText timing", () => {
  it("rotates every 2500ms and loops the three descriptors in order", () => {
    vi.useFakeTimers();
    const onNext = vi.fn();
    render(<RotatingText texts={["Private", "Secure", "Stealth"]} rotationInterval={2500} onNext={onNext} />);
    act(() => vi.advanceTimersByTime(2499));
    expect(onNext).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onNext).toHaveBeenLastCalledWith(1);
    act(() => vi.advanceTimersByTime(2500));
    expect(onNext).toHaveBeenLastCalledWith(2);
    act(() => vi.advanceTimersByTime(2500));
    expect(onNext).toHaveBeenLastCalledWith(0);
    expect(onNext).toHaveBeenCalledTimes(3);
  });

  it("stops rotation when unmounted", () => {
    vi.useFakeTimers();
    const onNext = vi.fn();
    const { unmount } = render(<RotatingText texts={["Private", "Secure", "Stealth"]} rotationInterval={2500} onNext={onNext} />);
    unmount();
    act(() => vi.advanceTimersByTime(7500));
    expect(onNext).not.toHaveBeenCalled();
  });
});