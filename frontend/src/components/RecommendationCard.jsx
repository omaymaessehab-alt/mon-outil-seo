const PRIORITY_STYLES = {
  elevee:  { label: 'Priorité élevée',  bg: 'bg-red-500/10',    border: 'border-red-500/30',    text: 'text-red-400'    },
  moyenne: { label: 'Priorité moyenne', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400' },
  faible:  { label: 'Priorité faible',  bg: 'bg-slate-700/30',  border: 'border-slate-600/30',  text: 'text-slate-400'  },
};

const IMPACT_STYLES = {
  eleve:  { label: 'Impact élevé',  text: 'text-green-400',  dot: 'bg-green-400'  },
  moyen:  { label: 'Impact moyen',  text: 'text-yellow-400', dot: 'bg-yellow-400' },
  faible: { label: 'Impact faible', text: 'text-slate-400',  dot: 'bg-slate-500'  },
};

const AXE_META = {
  citations: { icon: '📖', label: 'Citations'          },
  autorite:  { icon: '🏆', label: 'Autorité'           },
  fraicheur: { icon: '📅', label: 'Fraîcheur'          },
  schema:    { icon: '🔧', label: 'Données structurées' },
  eeat:      { icon: '🛡️', label: 'E-E-A-T'            },
};

export default function RecommendationCard({ rec, index }) {
  const pStyle  = PRIORITY_STYLES[rec.priorite]    || PRIORITY_STYLES.faible;
  const iStyle  = IMPACT_STYLES[rec.impact_estime] || IMPACT_STYLES.faible;
  const axeMeta = AXE_META[rec.axe_concerne];

  return (
    <div
      className={`card border ${pStyle.border} animate-slide-up`}
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="flex items-start gap-4">
        {/* Axe icon */}
        <div className="flex-shrink-0 w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-lg">
          {axeMeta?.icon || '💡'}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          {/* Title + badges */}
          <div className="flex flex-wrap items-start gap-2">
            <span className="font-bold text-sm text-slate-100 leading-snug">{rec.titre}</span>
          </div>

          {/* Description */}
          <p className="text-slate-400 text-sm leading-relaxed">{rec.description}</p>

          {/* Action concrète */}
          {rec.action_concrete && (
            <div className="flex items-start gap-2 bg-slate-800/60 border border-slate-700/40 rounded-xl p-3 mt-1">
              <span className="text-blue-400 flex-shrink-0 mt-0.5">→</span>
              <p className="text-slate-300 text-xs leading-relaxed font-medium">
                <span className="text-slate-500 font-normal">Action : </span>
                {rec.action_concrete}
              </p>
            </div>
          )}

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${pStyle.bg} ${pStyle.text}`}>
              {pStyle.label}
            </span>
            <span className={`text-xs font-medium flex items-center gap-1.5 ${iStyle.text}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${iStyle.dot}`} />
              {iStyle.label}
            </span>
            {axeMeta && (
              <span className="text-xs text-slate-500">
                Axe : {axeMeta.label}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
