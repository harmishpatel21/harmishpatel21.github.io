import React from 'react';

/** One small drawing per project, keyed by the "art" value in projects.json. */
const Chat = () => (
  <svg viewBox="0 0 400 200">
    <rect x="196" y="30" width="172" height="46" fill="#ffc62e" />
    <text x="214" y="59" fill="#10262f">Are you online?</text>
    <rect x="32" y="96" width="250" height="74" fill="#e3f1f2" />
    <text x="50" y="127" fill="#10262f">No. I’m running entirely</text>
    <text x="50" y="151" fill="#10262f">on your own machine.</text>
  </svg>
);

const taken = [1, 2, 5, 6, 8, 11];
const Booking = () => (
  <svg viewBox="0 0 400 200">
    {Array.from({ length: 12 }, (_, i) => {
      const x = 32 + (i % 4) * 86;
      const y = 26 + Math.floor(i / 4) * 52;
      const minutes = 17 * 60 + i * 30;
      const label = `${Math.floor(minutes / 60) - 12}:${minutes % 60 ? '30' : '00'}`;
      const booked = i === 7;
      return (
        <g key={i}>
          <rect x={x} y={y} width="78" height="44" fill={booked ? '#10404e' : 'none'} stroke="#10404e" strokeWidth="2" />
          <text x={x + 39} y={y + 28} textAnchor="middle" fill={booked ? '#fff' : '#10262f'} opacity={taken.includes(i) ? 0.45 : 1}>
            {label}
          </text>
          {taken.includes(i) && <path d={`M${x + 16} ${y + 23}h46`} stroke="#10262f" strokeWidth="2" />}
        </g>
      );
    })}
  </svg>
);

const Podcast = () => (
  <svg viewBox="0 0 400 200">
    {Array.from({ length: 48 }, (_, i) => {
      const first = Math.floor(i / 12) % 2 === 0;
      const part = (i % 12) / 11;
      const h = 8 + Math.sin(part * Math.PI) * (34 + 26 * Math.abs(Math.sin(i * 2.3)));
      return <rect key={i} x={32 + i * 7} y={(first ? 66 : 134) - h / 2} width="4" height={h} fill={first ? '#10262f' : '#fff'} />;
    })}
  </svg>
);

const Script = () => (
  <svg viewBox="0 0 400 200" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g stroke="#0a5a70" strokeWidth="3">
      <path d="M34 62c8-26 18-26 14-2s8 18 14 2 12-18 12-4-6 16-8 6 14-16 20-4 4 10 12-4 12-16 10-2 8 12 14 0 10-14 12-4 6 10 14-2" />
      <path d="M34 108c6-14 14-16 14-4s4 10 12-4 10-30 8-10-4 24 6 14 12-18 16-8-8 18-8 8 16-12 22-4 8 6 14-4 6-10 8 0 8 6 16-2" />
      <path d="M34 152c10-20 18-14 12 0s8 6 14-4 10-10 10 0 8 8 14-2 12-28 10-8 0 20 10 10 12-10 14-2" />
    </g>
    <path d="M196 100h36m-12-11 12 11-12 11" stroke="#10262f" strokeWidth="2.5" />
    <g fill="#10262f">
      <rect x="262" y="62" width="106" height="9" />
      <rect x="262" y="84" width="90" height="9" />
      <rect x="262" y="106" width="100" height="9" />
      <rect x="262" y="128" width="52" height="9" />
    </g>
  </svg>
);

const Snake = () => (
  <svg viewBox="0 0 400 200">
    {Array.from({ length: 105 }, (_, i) => (
      <circle key={i} cx={32 + (i % 15) * 24} cy={28 + Math.floor(i / 15) * 24} r="1.75" fill="#4f97a6" />
    ))}
    <path d="M80 148H152V76H224V124H272" fill="none" stroke="#ffc62e" strokeWidth="16" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="274" cy="121" r="2.5" fill="#10262f" />
    <path d="M288 124H320V60" fill="none" stroke="#e3f1f2" strokeWidth="2" strokeDasharray="2 6" />
    <rect x="312" y="44" width="16" height="16" fill="#ff8a73" />
  </svg>
);

const art: Record<string, React.FC> = { chat: Chat, booking: Booking, podcast: Podcast, script: Script, snake: Snake };

const ProjectArt: React.FC<{ name: string }> = ({ name }) => {
  const Drawing = art[name];
  return Drawing ? <div className={`art art-${name}`} aria-hidden="true"><Drawing /></div> : null;
};

export default ProjectArt;
