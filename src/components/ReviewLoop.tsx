import React, { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

/**
 * A small simulation of a model that knows when it is unsure. The contour lines are the model's score,
 * each mark is one prediction, and anything under the confidence bar goes to an agent instead.
 */
type Point = { x: number; y: number; positive: boolean; confidence: number; modelWrong: boolean; agentWrong: boolean };

const hills = [
  { x: 0.2, y: 0.34, sx: 0.13, sy: 0.24, a: 3.6 },
  { x: 0.63, y: 0.68, sx: 0.16, sy: 0.22, a: 3.9 },
  { x: 0.86, y: 0.2, sx: 0.1, sy: 0.18, a: 2.9 },
  { x: 0.42, y: 0.12, sx: 0.12, sy: 0.16, a: -1.6 },
  { x: 0.36, y: 0.86, sx: 0.12, sy: 0.16, a: -1.5 },
  // Outside the plot: these only shape the lines that run behind the headline.
  { x: -0.35, y: 0.95, sx: 0.22, sy: 0.24, a: 3 },
  { x: -0.6, y: 0.1, sx: 0.2, sy: 0.26, a: 2.6 }
];
const score = (x: number, y: number) =>
  hills.reduce((sum, h) => sum + h.a * Math.exp(-0.5 * (((x - h.x) / h.sx) ** 2 + ((y - h.y) / h.sy) ** 2)), -1.5);

const probability = (x: number, y: number) => 1 / (1 + Math.exp(-1.7 * score(x, y)));

function makePoints(): Point[] {
  let seed = 41;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const points: Point[] = [];
  for (let tries = 0; points.length < 60 && tries < 6000; tries++) {
    const x = 0.03 + random() * 0.94;
    const y = 0.07 + random() * 0.86;
    if (points.some((p) => Math.hypot((p.x - x) * 2.4, p.y - y) < 0.115)) continue;
    const p = probability(x, y);
    const confidence = Math.max(p, 1 - p);
    const modelWrong = random() > confidence;
    points.push({ x, y, positive: p > 0.5, confidence, modelWrong, agentWrong: modelWrong && random() < 0.2 });
  }
  return points;
}

const levels = [-2.4, -2, -1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6, 2];

/** The canvas fills the whole hero; the field is the part of it that holds the predictions. */
function draw(canvas: HTMLCanvasElement, field: HTMLElement) {
  const { width, height, left, top } = canvas.getBoundingClientRect();
  const area = field.getBoundingClientRect();
  const ctx = canvas.getContext('2d');
  if (!ctx || !width || !area.width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);

  const cell = 6;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const grid: number[][] = [];
  for (let j = 0; j <= rows; j++) {
    const y = (j * cell + top - area.top) / area.height;
    grid.push(Array.from({ length: cols + 1 }, (_, i) => score((i * cell + left - area.left) / area.width, y)));
  }

  // Marching squares: join the points where each level crosses a cell's edges.
  for (const level of levels) {
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const a = grid[j][i] - level;
        const b = grid[j][i + 1] - level;
        const c = grid[j + 1][i + 1] - level;
        const d = grid[j + 1][i] - level;
        const hits: [number, number][] = [];
        if (a > 0 !== b > 0) hits.push([i + a / (a - b), j]);
        if (b > 0 !== c > 0) hits.push([i + 1, j + b / (b - c)]);
        if (d > 0 !== c > 0) hits.push([i + d / (d - c), j + 1]);
        if (a > 0 !== d > 0) hits.push([i, j + a / (a - d)]);
        for (let k = 0; k + 1 < hits.length; k += 2) {
          ctx.moveTo(hits[k][0] * cell, hits[k][1] * cell);
          ctx.lineTo(hits[k + 1][0] * cell, hits[k + 1][1] * cell);
        }
      }
    }
    ctx.strokeStyle = level === 0 ? '#d5eef0' : level > 0 ? '#4f97a6' : '#2a6575';
    ctx.lineWidth = level === 0 ? 1.75 : 1;
    ctx.stroke();
  }
}

const ReviewLoop: React.FC<{ children: ReactNode }> = ({ children }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState(75);
  const [probe, setProbe] = useState<{ x: number; y: number } | null>(null);
  const points = useMemo(makePoints, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const field = fieldRef.current;
    if (!canvas || !field) return;
    const observer = new ResizeObserver(() => draw(canvas, field));
    observer.observe(canvas);
    observer.observe(field);
    return () => observer.disconnect();
  }, []);

  const toAgent = (p: Point) => p.confidence * 100 < bar;
  const reviewed = points.filter(toAgent).length;
  const mistakes = points.filter((p) => (toAgent(p) ? p.agentWrong : p.modelWrong)).length;

  const moveProbe = (e: React.PointerEvent<HTMLDivElement>) => {
    const area = e.currentTarget.getBoundingClientRect();
    setProbe({ x: (e.clientX - area.left) / area.width, y: (e.clientY - area.top) / area.height });
  };
  const p = probe ? probability(probe.x, probe.y) : 0;
  const sure = Math.min(99, Math.round(Math.max(p, 1 - p) * 100));

  return (
    <section className="hero" aria-label="Introduction">
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="hero-main wrap">
        <div className="hero-text">{children}</div>
        <div
          ref={fieldRef}
          className="field"
          role="img"
          aria-label="Simulated model predictions on a contour map. The ones the model is unsure about are circled for an agent to check."
          onPointerMove={moveProbe}
          onPointerDown={moveProbe}
          onPointerLeave={() => setProbe(null)}
        >
          {points.map((point) => {
            const agent = toAgent(point);
            const wrong = agent ? point.agentWrong : point.modelWrong;
            return (
              <span
                key={`${point.x}-${point.y}`}
                className={`dot ${point.positive ? 'dot-yes' : 'dot-no'}${agent ? ' dot-agent' : ''}${wrong ? ' dot-wrong' : ''}`}
                style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
              />
            );
          })}
          {probe && (
            <span
              className={`probe${probe.x > 0.6 ? ' probe-left' : ''}`}
              style={{ left: `${probe.x * 100}%`, top: `${probe.y * 100}%` }}
            >
              {sure}% sure, {sure < bar ? 'agent checks' : 'model decides'}
            </span>
          )}
        </div>
      </div>
      <div className="demo-bar">
        <div className="wrap">
          <div className="demo-slider">
            <label htmlFor="bar">
              Ask the agent below <output htmlFor="bar">{bar}% confidence</output>
            </label>
            <input id="bar" type="range" min={50} max={99} value={bar} onChange={(e) => setBar(Number(e.target.value))} />
          </div>
          <ul className="demo-counts" aria-live="polite">
            <li><i className="key dot-yes" /><span><b>{points.length - reviewed}</b> decided by the model</span></li>
            <li><i className="key dot-yes dot-agent" /><span><b>{reviewed}</b> checked by an agent</span></li>
            <li><i className="key dot-yes dot-wrong" /><span><b>{mistakes}</b> {mistakes === 1 ? 'mistake' : 'mistakes'} left</span></li>
          </ul>
          <p className="demo-note">
            A simulation: the model handles the easy cases, and an agent checks the ones it’s unsure about.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ReviewLoop;
