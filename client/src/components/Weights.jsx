// One weight for each factor. The lower it hangs, the more that factor needs work.
// The list under it says the same thing in words, so screen readers skip the picture.
const STRING = { good: 14, not_rated: 14, okay: 44, needs_work: 82 }; // length of the string
const SIZE = { good: 0.7, not_rated: 0.7, okay: 1, needs_work: 1.4 };
const SHORT = {
  'Payment history': 'Payments',
  'Credit usage': 'Card usage',
  'Length of history': 'History',
  'Recent applications': 'Applications',
  'Credit mix': 'Mix',
};

export default function Weights({ factors }) {
  const weights = factors.map((f, i) => ({
    ...f,
    x: 36 + i * 72, // five columns, 72 wide
    top: STRING[f.rating],
    bottom: STRING[f.rating] + 24 * SIZE[f.rating],
  }));
  const height = Math.max(...weights.map((w) => w.bottom)) + 24; // room for the lowest label

  return (
    <svg className="weights" viewBox={`0 0 360 ${height}`} aria-hidden="true">
      <path className="beam" d="M4 4 H356" />
      {weights.map((w) => (
        <g key={w.name} className={w.rating}>
          <path className="string" d={`M${w.x} 4 V${w.top}`} />
          <path className="weight" d="M-8 0 H8 L14 24 H-14 Z" transform={`translate(${w.x} ${w.top}) scale(${SIZE[w.rating]})`} />
          <text x={w.x} y={w.bottom + 16}>{SHORT[w.name]}</text>
        </g>
      ))}
    </svg>
  );
}
