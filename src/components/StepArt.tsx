import React from 'react';

/** Drawings for the four steps of the workflow, in the same flat style as the project cards. */
const filled = [0, 1, 3, 5, 6, 8, 9, 10, 14];
const Data = () => (
  <svg viewBox="0 0 240 180">
    <rect x="40" y="30" width="160" height="120" fill="#fff" />
    <rect x="40" y="30" width="160" height="24" fill="#10262f" />
    {Array.from({ length: 15 }, (_, i) => (
      <rect key={i} x={50 + (i % 5) * 29} y={64 + Math.floor(i / 5) * 28} width="22" height="18" fill={filled.includes(i) ? '#ffc62e' : '#d9e3e6'} />
    ))}
  </svg>
);

const Models = () => (
  <svg viewBox="0 0 240 180">
    <rect x="40" y="30" width="160" height="120" fill="#0c3340" />
    <path d="M52 132C104 126 104 58 188 46" fill="none" stroke="#e3f1f2" strokeWidth="3" />
    {[[64, 60], [84, 84], [98, 50], [66, 104], [124, 48]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="#ffc62e" />)}
    {[[118, 124], [142, 98], [160, 126], [172, 78], [146, 74]].map(([x, y]) => <rect key={x} x={x - 6} y={y - 6} width="13" height="13" fill="#ff8a73" />)}
  </svg>
);

const Agents = () => (
  <svg viewBox="0 0 240 180">
    <path d="M120 90 62 46M120 90 178 46M120 90 62 134M120 90 178 134" stroke="#10262f" strokeWidth="3" />
    {[[62, 46], [178, 46], [62, 134], [178, 134]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 22} y={y - 22} width="44" height="44" fill="#fff" />)}
    <g fill="none" stroke="#10262f" strokeWidth="3" strokeLinecap="round">
      <circle cx="60" cy="44" r="8" /><path d="m66 50 7 7" />
      <path d="M168 38h20M168 46h20M168 54h12" />
      <path d="m56 126-8 8 8 8M68 126l8 8-8 8" />
      <path d="m168 134 7 8 13-15" />
    </g>
    <circle cx="120" cy="90" r="30" fill="#10262f" />
    <circle cx="110" cy="88" r="5" fill="#ffc62e" /><circle cx="130" cy="88" r="5" fill="#ffc62e" />
  </svg>
);

const Production = () => (
  <svg viewBox="0 0 240 180">
    {[30, 73, 116].map((y, i) => (
      <g key={y}>
        <rect x="40" y={y} width="160" height="35" fill="#10262f" />
        <circle cx="60" cy={y + 17.5} r="6" fill={i === 1 ? '#ffc62e' : '#ff8a73'} />
        <path d={`M80 ${y + 17.5}H${[176, 150, 164][i]}`} stroke="#e3f1f2" strokeWidth="5" />
      </g>
    ))}
  </svg>
);

const art: Record<string, React.FC> = { Data, Models, Agents, Production };

const StepArt: React.FC<{ name: string }> = ({ name }) => {
  const Drawing = art[name];
  return Drawing ? <div className={`step-art step-${name.toLowerCase()}`} aria-hidden="true"><Drawing /></div> : null;
};

export default StepArt;
