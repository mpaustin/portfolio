import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ReplayPreview from "./ReplayPreview";

test("pausing cancels playback immediately and stale frames cannot advance the replay", () => {
  const originalLength = SVGElement.prototype.getTotalLength;
  const originalPoint = SVGElement.prototype.getPointAtLength;
  SVGElement.prototype.getTotalLength = () => 100;
  SVGElement.prototype.getPointAtLength = x => ({ x, y: 0 });
  const callbacks = new Map();
  let id = 0;
  const request = jest.spyOn(window, "requestAnimationFrame").mockImplementation(cb => {
    callbacks.set(++id, cb);
    return id;
  });
  const cancel = jest.spyOn(window, "cancelAnimationFrame").mockImplementation(frame => callbacks.delete(frame));
  const clock = jest.spyOn(performance, "now").mockReturnValue(1000);
  const step = (time) => {
    act(() => {
      const frames = [...callbacks.values()];
      callbacks.clear();
      frames.forEach(cb => cb(time));
    });
  };

  try {
    const view = render(<ReplayPreview />);
    const slider = screen.getByRole("slider", { name: "Replay progress" });
    fireEvent.click(screen.getByRole("button", { name: "Play preview" }));
    step(1100);
    expect(Number(slider.value)).toBeGreaterThan(470);
    const pausedAt = slider.value;
    const pausedMetrics = view.container.querySelector(".replayControls").textContent;
    const stale = [...callbacks.values()][0];
    fireEvent.click(screen.getByRole("button", { name: "Pause preview" }));
    expect(callbacks.size).toBe(0);
    act(() => stale(1200));
    step(1300);
    expect(slider.value).toBe(pausedAt);
    expect(view.container.querySelector(".replayControls").textContent).toBe(pausedMetrics.replace("Ⅱ", "▶"));

    fireEvent.click(screen.getByRole("button", { name: "Play preview" }));
    step(1400);
    expect(Number(slider.value)).toBeGreaterThan(Number(pausedAt));
    fireEvent.click(screen.getByRole("button", { name: "Pause preview" }));
    fireEvent.change(slider, { target: { value: "250" } });
    step(1500);
    expect(slider.value).toBe("250");
    expect(callbacks.size).toBe(0);
    view.unmount();
  } finally {
    request.mockRestore();
    cancel.mockRestore();
    clock.mockRestore();
    if (originalLength) SVGElement.prototype.getTotalLength = originalLength;
    else delete SVGElement.prototype.getTotalLength;
    if (originalPoint) SVGElement.prototype.getPointAtLength = originalPoint;
    else delete SVGElement.prototype.getPointAtLength;
  }
});
