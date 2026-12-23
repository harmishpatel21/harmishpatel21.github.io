import React, { useEffect, useRef, useState } from 'react';

/** Everything here is simulated. x runs along the pipe, y around it, both 0 to 1. */
type Candidate = { x: number; y: number; w: number; h: number; amp: number; score: number; real: boolean };

const c = (x: number, y: number, w: number, h: number, amp: number, score: number, real: boolean): Candidate =>
  ({ x, y, w, h, amp, score, real });

const candidates: Candidate[] = [
  c(0.07, 0.3, 0.05, 0.16, 1.0, 0.97, true),
  c(0.15, 0.72, 0.045, 0.13, 0.75, 0.88, true),
  c(0.33, 0.2, 0.055, 0.15, 0.85, 0.93, true),
  c(0.4, 0.62, 0.06, 0.2, 1.1, 0.98, true),
  c(0.48, 0.34, 0.04, 0.11, 0.42, 0.57, true),
  c(0.63, 0.77, 0.05, 0.14, 0.7, 0.82, true),
  c(0.7, 0.27, 0.055, 0.17, 0.95, 0.95, true),
  c(0.79, 0.55, 0.04, 0.11, 0.36, 0.44, true),
  c(0.91, 0.36, 0.05, 0.15, 0.62, 0.74, true),
  c(0.93, 0.8, 0.04, 0.11, 0.3, 0.33, true),
  c(0.2, 0.44, 0.045, 0.12, 0.26, 0.62, false),
  c(0.3, 0.85, 0.04, 0.1, 0.2, 0.38, false),
  c(0.52, 0.86, 0.045, 0.11, 0.22, 0.47, false),
  c(0.61, 0.46, 0.04, 0.1, 0.18, 0.28, false),
  c(0.85, 0.16, 0.045, 0.11, 0.2, 0.53, false),
  c(0.1, 0.9, 0.04, 0.1, 0.16, 0.22, false)
];
const welds = [0.255, 0.555, 0.845];
const totalReal = candidates.filter((d) => d.real).length;
const TRACES = 46;
const strokes = ['#2f7183', '#5fa3b1', '#a9d3d8', '#f3fbfa'];

function signal(x: number, y: number) {
  let v = 0;
  for (const d of candidates) {
    const u = (x - d.x) / (d.w * 0.24);
    const t = (y - d.y) / (d.h * 0.3);
    if (Math.abs(u) < 5 && Math.abs(t) < 4) v += d.amp * (1 - 0.6 * u * u) * Math.exp(-0.5 * (u * u + t * t));
  }
  for (const w of welds) {
    const u = (x - w) / 0.0035;
    if (Math.abs(u) < 5) v += 0.42 * (1 - 0.6 * u * u) * Math.exp(-0.5 * u * u);
  }
  return v;
}

function draw(canvas: HTMLCanvasElement) {
  const { width, height } = canvas.getBoundingClientRect();
  const ctx = canvas.getContext('2d');
  if (!ctx || !width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  ctx.lineWidth = 1;

  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  const paths = strokes.map(() => new Path2D());
  const step = 1.5;
  const lift = height * 0.075;

  for (let i = 0; i < TRACES; i++) {
    const y = (i + 0.5) / TRACES;
    let drift = 0;
    let px = 0;
    let py = y * height;
    for (let x = 0; x <= width + step; x += step) {
      drift = drift * 0.93 + random() * 0.035;
      const v = signal(x / width, y);
      const ny = y * height - (v + drift) * lift;
      const size = Math.abs(v);
      const level = size > 0.6 ? 3 : size > 0.28 ? 2 : size > 0.09 ? 1 : 0;
      paths[level].moveTo(px, py);
      paths[level].lineTo(x, ny);
      px = x;
      py = ny;
    }
  }
  paths.forEach((p, i) => {
    ctx.strokeStyle = strokes[i];
    ctx.stroke(p);
  });
}

const PipeScan: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [threshold, setThreshold] = useState(50);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => draw(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const flagged = candidates.filter((d) => d.score * 100 >= threshold);
  const found = flagged.filter((d) => d.real).length;
  const falseAlarms = flagged.length - found;

  return (
    <figure className="scan">
      <div className="scan-plot">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Simulated magnetic flux leakage traces from a section of pipe, with detected defects outlined"
        />
        {candidates.map((d) => {
          const on = d.score * 100 >= threshold;
          if (!on && !d.real) return null;
          return (
            <span
              key={`${d.x}-${d.y}`}
              aria-hidden="true"
              className={`box ${on ? (d.real ? 'box-found' : 'box-false') : 'box-missed'}`}
              style={{
                left: `${(d.x - d.w / 2) * 100}%`,
                top: `${(d.y - d.h / 2) * 100}%`,
                width: `${d.w * 100}%`,
                height: `${d.h * 100}%`
              }}
            />
          );
        })}
      </div>
      <div className="scan-controls">
        <div className="scan-slider">
          <label htmlFor="threshold">
            Confidence threshold <output htmlFor="threshold">{threshold}%</output>
          </label>
          <input
            id="threshold"
            type="range"
            min={20}
            max={95}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
          />
        </div>
        <ul className="scan-counts" aria-live="polite">
          <li><i className="key box-found" />{found} of {totalReal} defects found</li>
          <li><i className="key box-missed" />{totalReal - found} missed</li>
          <li><i className="key box-false" />{falseAlarms} false {falseAlarms === 1 ? 'alarm' : 'alarms'}</li>
        </ul>
      </div>
      <figcaption>
        Each line is one sensor travelling along a pipe. Drag the threshold: too low and analysts chase false alarms, too
        high and real corrosion slips past. The data is simulated, but the trade-off is the one I work on.
      </figcaption>
    </figure>
  );
};

export default PipeScan;
