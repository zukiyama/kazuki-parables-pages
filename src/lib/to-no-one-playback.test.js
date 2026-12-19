import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Execute the supplied canvas engine with drawing-only browser mocks.
const source = readFileSync(new URL("../components/ToNoOneFlickbook.tsx", import.meta.url), "utf8");
const engine = source.slice(source.indexOf("function createToNoOne("));

function animation(width, height) {
  let frame;
  let clock = 0;
  let completed = 0;
  const ctx = new Proxy({}, {
    get: (_, key) => key === "createImageData"
      ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
      : () => ctx,
  });
  const container = {
    getBoundingClientRect: () => ({ width, height }),
    appendChild: () => {},
  };
  const create = runInNewContext(`${engine}\ncreateToNoOne`, {
    document: { createElement: () => ({ style: {}, setAttribute() {}, getContext: () => ctx }) },
    Image: class { set src(value) { this.onload(); } },
    window: { devicePixelRatio: 1, addEventListener() {}, matchMedia: () => ({ matches: false }) },
    performance: { now: () => clock },
    requestAnimationFrame: (fn) => { frame = fn; return 1; },
    cancelAnimationFrame() {},
  });
  const api = create(container, { autoplay: false, onComplete: () => { completed++; } });
  const timeline = api.seek(0);
  api.play();
  return {
    timeline,
    advance(seconds) { clock = seconds * 1000; frame?.(); return completed; },
  };
}

describe("To No One replacement playback", () => {
  test("retains the approved 1.3× speed before revealing the title", () => {
    const scene = animation(1037, 700);
    const end = scene.timeline.cam1 / 1.3;
    expect(scene.advance(end - 0.02)).toBe(0);
    expect(scene.advance(end + 0.02)).toBe(1);
  });

  test("phone completion fires only once while the finished scene keeps animating", () => {
    const scene = animation(390, 780);
    const end = scene.timeline.cam1 / 1.3;
    expect(scene.advance(end + 0.02)).toBe(1);
    expect(scene.advance(end + 5)).toBe(1);
    expect(scene.advance(end + 10)).toBe(1);
  });
});