const scoreColor = (s) =>
  s >= 70 ? '#22c55e' : s >= 45 ? '#eab308' : '#ef4444';

const scoreLabel = (s) =>
  s >= 70 ? 'Excellent' : s >= 55 ? 'Bon' : s >= 40 ? 'Moyen' : 'Faible';

export function ScoreGauge({ score, label = 'Score GEO Global', size = 'lg' }) {
  const r         = size === 'lg' ? 52 : 38;
  const circ      = 2 * Math.PI * r;
  const fill      = circ * (score / 100);
  const color     = scoreColor(score);
  const svgSize   = size === 'lg' ? 140 : 100;
  const cx        = svgSize / 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(100,116,139,0.2)" strokeWidth="10" />
        <circle
          cx={cx} cy={cx} r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${fill} ${circ - fill}`}
          strokeDashoffset={circ * 0.25}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1.2s ease-out' }}
        />
        <text x={cx} y={cx + 2} textAnchor="middle" dominantBaseline="middle"
          fill="white" fontSize={size === 'lg' ? '22' : '16'} fontWeight="700">
          {score}
        </text>
        <text x={cx} y={cx + (size === 'lg' ? 18 : 13)} textAnchor="middle"
          fill={color} fontSize={size === 'lg' ? '9' : '7'} fontWeight="600">
          /100
        </text>
      </svg>
      <div className="text-center">
        <div className="text-xs font-semibold" style={{ color }}>{scoreLabel(score)}</div>
        {label && <div className="text-xs text-slate-400 mt-0.5">{label}</div>}
      </div>
    </div>
  );
}

export function ScoreBar({ score, label, color }) {
  const barColor = color || scoreColor(score);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-300 font-medium">{label}</span>
        <span className="font-bold" style={{ color: barColor }}>{score}/100</span>
      </div>
      <div className="score-bar-track">
        <div
          className="score-bar-fill"
          style={{ width: `${score}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}
