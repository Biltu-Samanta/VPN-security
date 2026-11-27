import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EncryptedText } from "@/components/ui/encrypted-text";

const preference = vi.hoisted(() => ({ reduced: false }));
vi.mock("motion/react", async (importOriginal) => ({
  ...await importOriginal<typeof import("motion/react")>(),
  useInView: () => true,
  useReducedMotion: () => preference.reduced,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  preference.reduced = false;
});

describe("EncryptedText animation", () => {
  it("reveals one character every 50ms and stops after the final character", () => {
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(performance, "now").mockReturnValue(0);
    const request = vi.fn((callback: FrameRequestCallback) => { frames.push(callback); return frames.length; });
    vi.stubGlobal("requestAnimationFrame", request);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    const { container } = render(<EncryptedText text="AB" charset="X" />);
    act(() => frames.shift()?.(49));
    expect(container.textContent).toBe("XX");
    act(() => frames.shift()?.(50));
    expect(container.textContent).toBe("AX");
    act(() => frames.shift()?.(100));
    expect(container.textContent).toBe("AB");
    expect(frames).toHaveLength(0);
  });

  it("does not schedule animation when reduced motion is requested", () => {
    preference.reduced = true;
    const request = vi.fn();
    vi.stubGlobal("requestAnimationFrame", request);
    render(<EncryptedText text="AB" />);
    expect(request).not.toHaveBeenCalled();
  });

  it("cancels the pending frame on unmount", () => {
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 42));
    const cancel = vi.fn();
    vi.stubGlobal("cancelAnimationFrame", cancel);
    const { unmount } = render(<EncryptedText text="AB" />);
    unmount();
    expect(cancel).toHaveBeenCalledWith(42);
  });
});