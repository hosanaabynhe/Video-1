import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

type Key = [number, number, number]; // time (s), x, y
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const at = (t: number, keys: Key[]) => {
  const times = keys.map((k) => k[0]);
  return {
    x: interpolate(t, times, keys.map((k) => k[1]), clamp),
    y: interpolate(t, times, keys.map((k) => k[2]), clamp),
  };
};

const attackers: {name: string; num: number; keys: Key[]}[] = [
  {name: 'ABEL', num: 10, keys: [[4, 540, 1300], [9, 520, 1080], [19, 510, 1030]]},
  {name: 'DAWIT', num: 7, keys: [[14, 830, 1130], [19, 760, 620]]},
  {name: 'SAMI', num: 9, keys: [[14, 300, 950], [19, 300, 760], [20.5, 320, 660], [24, 400, 590]]},
];

const defenders: Key[][] = [
  [[4, 440, 1120], [9, 470, 1000], [10.5, 470, 1000], [12, 600, 990]],
  [[4, 650, 1100], [9, 610, 990], [10.5, 610, 990], [12, 720, 1000]],
  [[14, 340, 780], [19, 500, 700], [24, 440, 660]],
  [[14, 720, 800], [19, 740, 660]],
];

const keeper: Key[] = [[24, 540, 420], [25.2, 450, 425]];

const ball: Key[] = [
  [4, 580, 1265], [9, 560, 1045], [19, 550, 995], [20.5, 355, 630],
  [24, 440, 555], [25.2, 620, 385],
];

const captions: [number, string][] = [
  [0, 'Watch number 10...'],
  [4, 'He pulls two defenders in'],
  [9.5, 'FAKE PASS to the right!'],
  [14, 'Dawit runs to open space'],
  [19, 'The gap is open. Through ball!'],
  [23, 'Sami shoots...'],
  [27, '1 fake + 1 run = 1 goal'],
];

const Arrow: React.FC<{d: string; color: string; show: number}> = ({d, color, show}) => (
  <path d={d} stroke={color} strokeWidth={10} strokeDasharray="24 18" fill="none" opacity={show} />
);

const Player: React.FC<{x: number; y: number; color: string; label?: string; name?: string}> = ({x, y, color, label, name}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={38} fill={color} stroke="white" strokeWidth={6} />
    <text y={13} textAnchor="middle" fontSize={36} fontWeight={800} fill="white">{label}</text>
    {name ? (
      <text y={-58} textAnchor="middle" fontSize={40} fontWeight={900} fill="#ffd60a" stroke="black" strokeWidth={8} paintOrder="stroke">{name}</text>
    ) : null}
  </g>
);

export const Tactic: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const between = (a: number, b: number) =>
    interpolate(t, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], clamp);
  const caption = [...captions].reverse().find((c) => t >= c[0])![1];
  const focus = t < 14 ? 0 : t < 19 ? 1 : 2;
  const f = at(t, attackers[focus].keys);
  const b = at(t, ball);
  const summary = interpolate(t, [27, 27.5], [0, 1], clamp);
  const goal = interpolate(t, [25.2, 25.6, 26.8, 27], [0, 1, 1, 0], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#0b0b0f'}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" fontFamily="Arial, sans-serif">
        <rect x={60} y={110} width={960} height={140} rx={28} fill="white" />
        <text x={540} y={205} textAnchor="middle" fontSize={72} fontWeight={900} fill="#111">1000 IQ MOMENT</text>

        <rect x={60} y={360} width={960} height={1260} fill="#2e8b3d" />
        {[0, 2, 4, 6].map((i) => (
          <rect key={i} x={60} y={360 + i * 180} width={960} height={180} fill="#35994a" />
        ))}
        <g stroke="white" strokeWidth={6} fill="none" opacity={0.85}>
          <rect x={60} y={360} width={960} height={1260} />
          <rect x={250} y={360} width={580} height={260} />
          <rect x={390} y={360} width={300} height={100} />
          <line x1={60} y1={1420} x2={1020} y2={1420} />
          <circle cx={540} cy={1420} r={150} />
        </g>
        <rect x={400} y={315} width={280} height={45} fill="none" stroke="white" strokeWidth={8} />

        <Arrow d="M 560 1010 L 850 880" color="#ff4d4d" show={between(9.5, 13.5)} />
        <Arrow d="M 830 1130 L 760 620" color="white" show={Math.max(between(14, 19), summary)} />
        <Arrow d="M 550 995 L 355 630" color="#ffd60a" show={Math.max(between(19, 21.5), summary)} />
        <Arrow d="M 440 555 L 620 385" color="#ffd60a" show={summary} />

        {t < 25 ? (
          <circle cx={f.x} cy={f.y} r={70 + Math.sin(t * 6) * 6} fill="none" stroke="#ffd60a" strokeWidth={9} />
        ) : null}

        {defenders.map((keys, i) => (
          <Player key={i} {...at(t, keys)} color="#d62828" />
        ))}
        <Player {...at(t, keeper)} color="#222" label="1" />
        {attackers.map((p) => (
          <Player key={p.num} {...at(t, p.keys)} color="#1d4ed8" label={String(p.num)} name={p.name} />
        ))}
        <circle cx={b.x} cy={b.y} r={20} fill="white" stroke="black" strokeWidth={6} />

        <text x={540} y={1000} textAnchor="middle" fontSize={220} fontWeight={900} fill="#ffd60a" stroke="black" strokeWidth={16} paintOrder="stroke" opacity={goal}>GOAL!</text>

        <text x={540} y={1750} textAnchor="middle" fontSize={58} fontWeight={800} fill="white">{caption}</text>
      </svg>
    </AbsoluteFill>
  );
};
