import { renderHook } from "@testing-library/react";
import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { useIdleTimer } from "../hooks/useIdleTimer";

describe("useIdleTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls onIdle after the timeout elapses", () => {
    const onIdle = vi.fn();
    renderHook(() => useIdleTimer(onIdle, 5_000));

    vi.advanceTimersByTime(5_000);

    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it("does not call onIdle before the timeout", () => {
    const onIdle = vi.fn();
    renderHook(() => useIdleTimer(onIdle, 5_000));

    vi.advanceTimersByTime(4_999);

    expect(onIdle).not.toHaveBeenCalled();
  });

  it("resets the timer when user activity is detected", () => {
    const onIdle = vi.fn();
    renderHook(() => useIdleTimer(onIdle, 5_000));

    // Advance most of the way through the timeout
    vi.advanceTimersByTime(4_000);

    // User moves the mouse — should reset the countdown
    window.dispatchEvent(new MouseEvent("mousedown"));

    // Another 4 seconds pass — we're only at 4s of the fresh countdown
    vi.advanceTimersByTime(4_000);
    expect(onIdle).not.toHaveBeenCalled();

    // Now the reset timeout fully elapses
    vi.advanceTimersByTime(1_001);
    expect(onIdle).toHaveBeenCalledTimes(1);
  });

  it("removes all event listeners on unmount", () => {
    const onIdle = vi.fn();
    const spy = vi.spyOn(window, "removeEventListener");

    const { unmount } = renderHook(() => useIdleTimer(onIdle, 5_000));
    unmount();

    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
