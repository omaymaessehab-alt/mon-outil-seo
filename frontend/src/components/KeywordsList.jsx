const pertColor = (p) =>
  p >= 0.7 ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
  : p >= 0.4 ? 'bg-slate-700/60 text-slate-300 border-slate-600/30'
  : 'bg-slate-800/60 text-slate-500 border-slate-700/20';

export default function KeywordsList({ keywords }) {
  if (!keywords?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((kw) => (
        <span
          key={kw.mot_cle || kw.mot}
          className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all duration-200 hover:scale-105 cursor-default ${pertColor(kw.pertinence)}`}
          title={`Fréquence: ${kw.frequence} — Pertinence: ${Math.round(kw.pertinence * 100)}%`}
        >
          {kw.mot_cle || kw.mot}
        </span>
      ))}
    </div>
  );
}
