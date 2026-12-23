import React, { useEffect, useRef, useState } from 'react';

/**
 * Shapes ride a belt through a model. The model labels most of them; every fourth one it isn't sure about,
 * so that one takes the upper track past an agent before it rejoins the belt.
 */
const COUNT = 12;
const GAP = 130;
const LENGTH = COUNT * GAP;
const BELT = 290;
const UPPER = 108;
const MODEL_X = 605;
const AGENT_X = 855;
const SPEED = 62; // units per second

const ease = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
const trackY = (x: number) => BELT + (UPPER - BELT) * (x < AGENT_X ? ease((x - 690) / 100) : 1 - ease((x - 925) / 100));
const upperTrack = Array.from({ length: 69 }, (_, i) => `${i ? 'L' : 'M'}${688 + i * 5} ${trackY(688 + i * 5).toFixed(1)}`).join('');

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

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const place = () => {
      items.current.forEach((el, i) => {
        if (!el) return;
        const x = ((i * GAP + time.current * SPEED) % LENGTH) - 60;
        const y = unsure(i) ? trackY(x) : BELT;
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 30).toFixed(1)})`);
        el.dataset.state = x < MODEL_X ? 'new' : unsure(i) && x < AGENT_X ? 'unsure' : 'done';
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
  }, [playing, visible]);

  return (
    <figure className="conveyor" ref={root}>
      <svg
        viewBox="0 0 1440 330"
        preserveAspectRatio="xMidYMax slice"
        role="img"
        aria-label="Shapes move along a belt into a model, which labels them. The ones it is unsure about go up to an agent for a second look."
      >
        <path className="track" d={`M-400 ${BELT}H1840`} />
        <path className="track" d={upperTrack} />
        {Array.from({ length: COUNT }, (_, i) => (
          <g key={i} ref={(el) => { items.current[i] = el; }} className={`item item-${kinds[i % 3]}`}>
            <Shape kind={kinds[i % 3]} />
            <text className="item-ask" y="9" textAnchor="middle">?</text>
            <path className="item-tick" d="M-10 2-3 9 11-7" />
          </g>
        ))}
        <g className="block-model">
          <rect x="520" y="140" width="170" height="164" />
          <path d="M540 232C580 222 590 172 668 166" />
          <circle cx="560" cy="180" r="7" /><circle cx="586" cy="164" r="7" /><circle cx="592" cy="190" r="7" />
          <rect x="612" y="212" width="13" height="13" /><rect x="640" y="194" width="13" height="13" /><rect x="650" y="224" width="13" height="13" />
          <text x="605" y="280" textAnchor="middle">Model</text>
        </g>
        <g className="block-agent">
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
