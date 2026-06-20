import { useState, useEffect } from 'react';

const LLM_META = {
  chatgpt:    { label: 'ChatGPT',    color: '#10a37f' },
  gemini:     { label: 'Gemini',     color: '#4285f4' },
  perplexity: { label: 'Perplexity', color: '#8b5cf6' },
};

const scoreColor = (s) => s >= 70 ? '#22c55e' : s >= 45 ? '#eab308' : '#ef4444';
const scoreLabel = (s) => s >= 70 ? 'Excellent' : s >= 55 ? 'Bon' : s >= 40 ? 'Moyen' : 'Faible';

export default function HistoryPage({ onBack, onViewAnalysis }) {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [loadingView, setLoadingView] = useState(null);

  useEffect(() => {
    fetch('/api/analyses')
      .then((r) => r.json())
      .then((data) => { setAnalyses(data.analyses || []); setLoading(false); })
      .catch(() => { setError('Impossible de charger l\'historique.'); setLoading(false); });
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer définitivement cette analyse ?')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/analyses/${id}`, { method: 'DELETE' });
      if (res.ok) setAnalyses((prev) => prev.filter((a) => a.id_analyse !== id));
    } finally {
      setDeleting(null);
    }
  };

  const handleView = async (id) => {
    setLoadingView(id);
    await onViewAnalysis(id);
    setLoadingView(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4 sticky top-0 z-30 bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm"
          >
            ← Accueil
          </button>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-xs font-bold">
              G
            </div>
            <span className="font-bold tracking-tight">GEO Analyzer</span>
          </div>
          <span className="ml-auto text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full">Bêta</span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {/* Title */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl font-bold text-slate-100">Historique des analyses</h1>
          <p className="text-slate-400 text-sm mt-1">
            {analyses.length > 0
              ? `${analyses.length} analyse${analyses.length > 1 ? 's' : ''} enregistrée${analyses.length > 1 ? 's' : ''}`
              : 'Retrouvez toutes vos analyses GEO précédentes'}
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-slate-400 text-sm">Chargement de l'historique…</p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="card border-red-500/30 text-center py-10">
            <p className="text-red-400">{error}</p>
            <button
              onClick={onBack}
              className="btn-primary mt-4"
            >
              Retour à l'accueil
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && analyses.length === 0 && (
          <div className="card text-center py-16 animate-fade-in">
            <div className="text-5xl mb-4">📊</div>
            <h2 className="text-lg font-semibold text-slate-200 mb-2">Aucune analyse pour le moment</h2>
            <p className="text-slate-500 text-sm mb-6">
              Lancez votre première analyse GEO depuis la page d'accueil.
            </p>
            <button onClick={onBack} className="btn-primary">
              Lancer une analyse →
            </button>
          </div>
        )}

        {/* Analysis list */}
        {!loading && !error && analyses.length > 0 && (
          <div className="space-y-4 animate-slide-up">
            {analyses.map((analysis, idx) => (
              <AnalysisCard
                key={analysis.id_analyse}
                analysis={analysis}
                index={idx}
                onView={() => handleView(analysis.id_analyse)}
                onDelete={() => handleDelete(analysis.id_analyse)}
                isDeleting={deleting === analysis.id_analyse}
                isLoadingView={loadingView === analysis.id_analyse}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800 py-4 text-center text-slate-600 text-xs">
        GEO Analyzer — Outil d'analyse Generative Engine Optimization
      </footer>
    </div>
  );
}

function AnalysisCard({ analysis, index, onView, onDelete, isDeleting, isLoadingView }) {
  const { id_analyse, url_analysee, date_analyse, score_global, statut, titre_page, llm_scores } = analysis;
  const color  = scoreColor(score_global ?? 0);
  const label  = scoreLabel(score_global ?? 0);
  const domain = (() => { try { return new URL(url_analysee).hostname.replace('www.', ''); } catch { return url_analysee; } })();

  return (
    <div
      className="card hover:border-slate-600 transition-all duration-200 animate-slide-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">

        {/* Score badge */}
        <div
          className="flex-shrink-0 w-16 h-16 rounded-2xl flex flex-col items-center justify-center border-2"
          style={{ borderColor: `${color}60`, background: `${color}10` }}
        >
          {score_global != null ? (
            <>
              <span className="text-xl font-bold leading-none" style={{ color }}>{score_global}</span>
              <span className="text-[10px] font-semibold mt-0.5" style={{ color }}>{label}</span>
            </>
          ) : (
            <span className="text-slate-600 text-xs">N/A</span>
          )}
        </div>

        {/* Main info */}
        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-slate-100 text-sm truncate">{domain}</p>
            <StatusBadge statut={statut} />
          </div>
          <p className="text-xs text-slate-500 truncate">{url_analysee}</p>
          {titre_page && statut === 'terminee' && (
            <p className="text-xs text-slate-500 italic truncate">«{titre_page}»</p>
          )}
          <p className="text-xs text-slate-600">
            {new Date(date_analyse).toLocaleDateString('fr-FR', {
              day: 'numeric', month: 'long', year: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </p>
        </div>

        {/* LLM scores */}
        {llm_scores && statut === 'terminee' && (
          <div className="hidden md:flex items-center gap-4 flex-shrink-0 border-l border-slate-700/50 pl-4">
            {['chatgpt', 'gemini', 'perplexity'].map((k) => {
              const s = llm_scores[k];
              if (s == null) return null;
              const m = LLM_META[k];
              return (
                <div key={k} className="text-center">
                  <div className="text-base font-bold" style={{ color: m.color }}>{s}</div>
                  <div className="text-[10px] text-slate-500">{m.label}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {statut === 'terminee' && (
            <button
              onClick={onView}
              disabled={isLoadingView}
              className="flex items-center gap-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white px-4 py-2 rounded-xl transition-colors"
            >
              {isLoadingView ? (
                <>
                  <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Chargement…
                </>
              ) : (
                'Voir rapport'
              )}
            </button>
          )}
          <button
            onClick={onDelete}
            disabled={isDeleting}
            title="Supprimer cette analyse"
            className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
          >
            {isDeleting ? (
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ statut }) {
  if (statut === 'terminee') return (
    <span className="text-xs font-medium text-green-400 bg-green-400/10 border border-green-400/20 px-2 py-0.5 rounded-full">
      ✓ Terminée
    </span>
  );
  if (statut === 'erreur') return (
    <span className="text-xs font-medium text-red-400 bg-red-400/10 border border-red-400/20 px-2 py-0.5 rounded-full">
      ✗ Erreur
    </span>
  );
  return (
    <span className="text-xs font-medium text-yellow-400 bg-yellow-400/10 border border-yellow-400/20 px-2 py-0.5 rounded-full">
      ⟳ En cours
    </span>
  );
}
