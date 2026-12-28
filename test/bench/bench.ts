import { mountSvgMotion, type SvgMotionPreset } from "../../src/index";

function makeSvg(n: number): string {
  const cols = Math.ceil(Math.sqrt(n));
  const paths: string[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i % cols) * 10 + 2;
    const y = Math.floor(i / cols) * 10 + 2;
    paths.push(
      `<path d="M${x} ${y} l6 0 l0 6 l-6 0 z" fill="none" stroke="#111" stroke-width="0.5"/>`,
    );
  }
  const s = cols * 10 + 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" width="800" height="600">${paths.join("")}</svg>`;
}

(window as unknown as Record<string, unknown>).runBench = async (
  paths: number,
  preset: SvgMotionPreset,
  ms: number,
) => {
  const stage = document.querySelector("#stage")!;
  stage.replaceChildren();
  const t0 = performance.now();
  const inst = await mountSvgMotion(stage, makeSvg(paths), {
    preset,
    trust: "trusted",
    duration: ms,
    iterations: 1,
    autoplay: true,
  });
  const mountMs = performance.now() - t0;
  const frames: number[] = [];
  let last = performance.now();
  const end = last + ms * 0.95;
  await new Promise<void>((resolve) => {
    const tick = (t: number) => {
      frames.push(t - last);
      last = t;
      if (t < end) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
  inst.destroy();
  frames.shift();
  const sorted = [...frames].sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)]!;
  const p95 = sorted[Math.floor(sorted.length * 0.95)]!;
  return {
    paths,
    preset,
    frames: frames.length,
    mountMs: Math.round(mountMs),
    medianFrameMs: +med.toFixed(2),
    medianFps: +(1000 / med).toFixed(1),
    p95FrameMs: +p95.toFixed(2),
    worstFrameMs: +sorted[sorted.length - 1]!.toFixed(1),
  };
};
