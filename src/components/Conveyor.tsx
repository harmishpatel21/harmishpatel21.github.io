import React, { useEffect, useRef, useState } from 'react';

/**
 * Shapes ride a belt through a model. The model labels most of them; every fourth one it isn't sure about,
 * so that one takes the upper track past an agent before it rejoins the belt.
 */
type Layout = {
  width: number; height: number; count: number; gap: number; speed: number;
  belt: number; upper: number; model: number; agent: number;
  climb: [number, number]; descend: [number, number];
  block: number; item: number;
};

// Phones get their own arrangement, so the whole journey fits on screen instead of being cropped.
const wide: Layout = {
  width: 1440, height: 330, count: 12, gap: 130, speed: 62,
  belt: 290, upper: 108, model: 605, agent: 855,
  climb: [690, 790], descend: [925, 1025], block: 1, item: 1
};
const phone: Layout = {
  width: 390, height: 236, count: 8, gap: 70, speed: 34,
  belt: 214, upper: 74, model: 124, agent: 270,
  climb: [180, 236], descend: [304, 360], block: 0.64, item: 0.7
};
const phoneQuery = '(max-width: 40rem)';

const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const trackY = (l: Layout, x: number) => {
  const [from, to] = x < l.agent ? l.climb : l.descend;
  const up = x < l.agent ? ease((x - from) / (to - from)) : 1 - ease((x - from) / (to - from));
  return l.belt + (l.upper - l.belt) * up;
};
const upperTrack = (l: Layout) =>
  Array.from({ length: 81 }, (_, i) => {
    const x = l.climb[0] + ((l.descend[1] - l.climb[0]) * i) / 80;
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${trackY(l, x).toFixed(1)}`;
  }).join('');

const kinds = ['circle', 'square', 'triangle'] as const;
const unsure = (i: number) => i % 4 === 1;

const Shape: React.FC<{ kind: (typeof kinds)[number] }> = ({ kind }) =>
  kind === 'circle' ? <circle r="25" /> : kind === 'square' ? <rect x="-23" y="-23" width="46" height="46" /> : <path d="M0-27 28 23H-28Z" />;

const Conveyor: React.FC = () => {
  const root = useRef<HTMLElement>(null);
  const items = useRef<(SVGGElement | null)[]>([]);
  const time = useRef(0.9);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(true);
  const [layout, setLayout] = useState(() => (window.matchMedia(phoneQuery).matches ? phone : wide));

  useEffect(() => {
    const query = window.matchMedia(phoneQuery);
    const update = () => setLayout(query.matches ? phone : wide);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const { count, gap, speed, belt, model, agent, item } = layout;
    const place = () => {
      items.current.slice(0, count).forEach((el, i) => {
        if (!el) return;
        const x = ((i * gap + time.current * speed) % (count * gap)) - 60;
        const y = (unsure(i) ? trackY(layout, x) : belt) - 30 * item;
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${item})`);
        el.dataset.state = x < model ? 'new' : unsure(i) && x < agent ? 'unsure' : 'done';
      });
    };
    place();
    if (!playing || !visible) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      time.current += Math.min(0.1, (now - last) / 1000);
      last = now;
      place();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, layout]);

  const { width, height, count, belt, upper, model, agent, block } = layout;

  return (
    <figure className="conveyor" ref={root}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMax slice"
        role="img"
        aria-label="Shapes move along a belt into a model, which labels them. The ones it is unsure about go up to an agent for a second look."
      >
        <path className="track" d={`M-400 ${belt}H1840`} />
        <path className="track" d={upperTrack(layout)} />
        {Array.from({ length: count }, (_, i) => (
          <g key={i} ref={(el) => { items.current[i] = el; }} className={`item item-${kinds[i % 3]}`}>
            <Shape kind={kinds[i % 3]} />
            <text className="item-ask" y="9" textAnchor="middle">?</text>
            <path className="item-tick" d="M-10 2-3 9 11-7" />
          </g>
        ))}
        <g className="block-model" transform={`translate(${model - 605 * block} ${belt - 290 * block}) scale(${block})`}>
          <rect x="520" y="140" width="170" height="164" />
          <path d="M540 232C580 222 590 172 668 166" />
          <circle cx="560" cy="180" r="7" /><circle cx="586" cy="164" r="7" /><circle cx="592" cy="190" r="7" />
          <rect x="612" y="212" width="13" height="13" /><rect x="640" y="194" width="13" height="13" /><rect x="650" y="224" width="13" height="13" />
          <text x="605" y="280" textAnchor="middle">Model</text>
        </g>
        <g className="block-agent" transform={`translate(${agent - 855 * block} ${upper - 108 * block}) scale(${block})`}>
          <rect x="775" y="6" width="160" height="124" />
          <circle cx="848" cy="50" r="24" /><path d="M866 68 886 88M838 50l8 8 13-15" />
          <text x="855" y="117" textAnchor="middle">Agent</text>
        </g>
      </svg>
      <figcaption className="wrap">
        <span>The model handles what it’s sure about. An agent takes a second look at the rest.</span>
        <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'} animation</button>
      </figcaption>
    </figure>
  );
};

export default Conveyor;
