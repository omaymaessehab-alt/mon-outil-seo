const PRIORITY_STYLES = {
  elevee:  { label: 'Priorité élevée',   bg: 'bg-red-500/10',    border: 'border-red-500/30',    text: 'text-red-400'    },
  moyenne: { label: 'Priorité moyenne',  bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400' },
  faible:  { label: 'Priorité faible',   bg: 'bg-slate-700/30',  border: 'border-slate-600/30',  text: 'text-slate-400'  },
};

const IMPACT_STYLES = {
  eleve:  { label: 'Impact élevé',  text: 'text-green-400'  },
  moyen:  { label: 'Impact moyen',  text: 'text-yellow-400' },
  faible: { label: 'Impact faible', text: 'text-slate-400'  },
};

const AXE_ICONS = {
  citations: '📖',
  autorite:  '🏆',
  fraicheur: '📅',
  schema:    '🔧',
  eeat:      '🛡️',
};

export default function RecommendationCard({ rec, index }) {
  const pStyle = PRIORITY_STYLES[rec.priorite]  || PRIORITY_STYLES.faible;
  const iStyle = IMPACT_STYLES[rec.impact_estime] || IMPACT_STYLES.faible;

  return (
    <div className={`card border ${pStyle.border} animate-slide-up`}
         style={{ animationDelay: `${index * 80}ms` }}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-9 h-9 bg-slate-800 rounded-xl flex items-center justify-center text-lg">
          {AXE_ICONS[rec.axe_concerne] || '💡'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-bold text-sm text-slate-100 leading-snug">{rec.titre}</span>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed mb-3">{rec.description}</p>
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${pStyle.bg} ${pStyle.text}`}>
              {pStyle.label}
            </span>
            <span className={`text-xs font-medium ${iStyle.text}`}>
              {iStyle.label}
            </span>
            {rec.axe_concerne && (
              <span className="text-xs text-slate-500 capitalize">
                Axe : {rec.axe_concerne}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
