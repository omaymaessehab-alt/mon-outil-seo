import { useState } from 'react';

const GEO_AXES = [
  { key: 'citations',  label: 'Citations',           color: 'blue',   desc: 'Sources, stats & références citables' },
  { key: 'autorite',  label: 'Autorité',             color: 'purple', desc: 'E-E-A-T, backlinks, réputation' },
  { key: 'fraicheur', label: 'Fraîcheur',            color: 'green',  desc: 'Dates de publication & mise à jour' },
  { key: 'schema',    label: 'Données structurées',  color: 'orange', desc: 'Schema.org, JSON-LD, Open Graph' },
  { key: 'eeat',      label: 'E-E-A-T',              color: 'pink',   desc: 'Expérience, expertise, confiance' },
];

const FEATURES = [
  { icon: '🎯', title: 'Scores par LLM',        desc: 'ChatGPT, Gemini et Perplexity évalués individuellement' },
  { icon: '📊', title: '5 Axes GEO',             desc: 'Citations, Autorité, Fraîcheur, Schema, E-E-A-T' },
  { icon: '🤖', title: 'Recommandations IA',     desc: '5 recommandations actionnables générées par IA' },
  { icon: '📄', title: 'Export PDF',             desc: 'Rapport complet prêt à partager avec vos clients' },
];

const WHY_GEO = [
  {
    stat: '+60 %',
    desc: 'des recherches en ligne passeront par des IA génératives d\'ici 2026',
    icon: '🚀',
  },
  {
    stat: '3×',
    desc: 'plus de trafic qualifié lorsqu\'un site est cité comme source par un LLM',
    icon: '📈',
  },
  {
    stat: '82 %',
    desc: 'des utilisateurs font confiance aux réponses générées par les moteurs IA',
    icon: '🤝',
  },
];

const colorMap = {
  blue:   { text: 'text-blue-400',   bg: 'bg-blue-400/10',   border: 'border-blue-400/20' },
  purple: { text: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
  green:  { text: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/20' },
  orange: { text: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20' },
  pink:   { text: 'text-pink-400',   bg: 'bg-pink-400/10',   border: 'border-pink-400/20' },
};

export default function HomePage({ onAnalyze, error, onHistory }) {
  const [url, setUrl]         = useState('');
  const [loading, setLoading] = useState(false);
  const [urlError, setUrlErr] = useState('');

  const validate = (v) => {
    try {
      const u = new URL(v);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch { return false; }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = url.trim();
    if (!validate(trimmed)) {
      setUrlErr('Entrez une URL valide commençant par http:// ou https://');
      return;
    }
    setUrlErr('');
    setLoading(true);
    try { await onAnalyze(trimmed); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 px-6 py-4 sticky top-0 z-30 bg-slate-950/90 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-sm font-bold">
            G
          </div>
          <span className="font-bold text-lg tracking-tight">GEO Analyzer</span>
          <nav className="ml-auto flex items-center gap-4">
            <button
              onClick={onHistory}
              className="text-sm text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Historique
            </button>
            <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full">Bêta</span>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-12">

        {/* ── Hero ── */}
        <div className="max-w-3xl w-full text-center space-y-6 animate-fade-in">
          <div className="inline-flex items-center gap-2 text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
            Optimisez votre présence dans les moteurs génératifs
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
            Analysez la visibilité de votre site{' '}
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              dans les LLMs
            </span>
          </h1>

          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Mesurez la <strong className="text-slate-300">GEO-readiness</strong> de votre site et obtenez des recommandations
            concrètes pour être cité par ChatGPT, Gemini et Perplexity.
          </p>

          {/* Search form */}
          <form onSubmit={handleSubmit} className="mt-6">
            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
              <div className="flex-1">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setUrlErr(''); }}
                  placeholder="https://votre-site.com"
                  className={`w-full bg-slate-900 border rounded-xl px-4 py-3.5 text-slate-100
                    placeholder-slate-500 outline-none transition-all duration-200
                    focus:ring-2 focus:ring-blue-500/50
                    ${urlError ? 'border-red-500' : 'border-slate-700 focus:border-blue-500'}`}
                  disabled={loading}
                />
                {(urlError || error) && (
                  <p className="text-red-400 text-sm mt-2 text-left">
                    {urlError || error}
                  </p>
                )}
              </div>
              <button
                type="submit"
                className="btn-primary whitespace-nowrap flex items-center justify-center gap-2 min-w-[160px]"
                disabled={loading || !url.trim()}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Démarrage…
                  </>
                ) : (
                  'Lancer l\'analyse GEO →'
                )}
              </button>
            </div>
          </form>

          <p className="text-slate-500 text-xs">
            Analyse complète en ~30–60 secondes · Aucune inscription requise
          </p>
        </div>

        {/* ── Feature cards ── */}
        <div className="max-w-5xl w-full mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up">
          {FEATURES.map((f) => (
            <div key={f.title} className="card hover:border-slate-600 transition-colors duration-200">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-sm text-slate-100 mb-1">{f.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* ── 5 GEO Axes ── */}
        <div className="max-w-5xl w-full mt-6 animate-slide-up">
          <div className="card">
            <h2 className="font-semibold text-slate-200 mb-1">Les 5 axes GEO évalués</h2>
            <p className="text-slate-500 text-xs mb-4">
              Chaque axe contribue au score de citabilité global de votre site web par les moteurs génératifs.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {GEO_AXES.map((item) => {
                const c = colorMap[item.color];
                return (
                  <div
                    key={item.key}
                    className={`rounded-xl p-3 border ${c.bg} ${c.border} text-center`}
                  >
                    <div className={`text-xs font-semibold mb-1 ${c.text}`}>{item.label}</div>
                    <div className="text-xs text-slate-500">{item.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Why GEO section ── */}
        <div className="max-w-5xl w-full mt-6 animate-slide-up">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">💡</span>
              <h2 className="font-semibold text-slate-200">Pourquoi le GEO est important ?</h2>
            </div>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Le <strong className="text-slate-300">Generative Engine Optimization (GEO)</strong> est la nouvelle frontière
              du référencement. Contrairement au SEO traditionnel (classement dans les résultats de recherche),
              le GEO vise à faire apparaître votre contenu comme source citée dans les réponses générées
              par les moteurs IA. Cette visibilité est stratégique : les utilisateurs font davantage confiance
              aux sources que les LLMs choisissent de mentionner.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              {WHY_GEO.map(({ stat, desc, icon }) => (
                <div key={stat} className="bg-slate-800/50 border border-slate-700/30 rounded-xl p-4 text-center">
                  <div className="text-2xl mb-2">{icon}</div>
                  <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-1">
                    {stat}
                  </div>
                  <div className="text-xs text-slate-400 leading-relaxed">{desc}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'SEO traditionnel',
                  points: ['Classement dans les SERP', 'Mots-clés & backlinks', 'Optimisation on-page HTML'],
                  color: 'slate',
                },
                {
                  title: 'GEO — Nouvelle génération',
                  points: ['Cité dans les réponses LLM', 'Autorité & données structurées', 'E-E-A-T & fraîcheur du contenu'],
                  color: 'blue',
                  highlight: true,
                },
              ].map(({ title, points, highlight }) => (
                <div
                  key={title}
                  className={`rounded-xl p-4 border ${highlight
                    ? 'bg-blue-500/5 border-blue-500/20'
                    : 'bg-slate-800/30 border-slate-700/30'}`}
                >
                  <h3 className={`text-sm font-semibold mb-3 ${highlight ? 'text-blue-300' : 'text-slate-400'}`}>
                    {highlight ? '✦ ' : ''}{title}
                  </h3>
                  <ul className="space-y-1.5">
                    {points.map((p) => (
                      <li key={p} className={`text-xs flex items-center gap-2 ${highlight ? 'text-slate-300' : 'text-slate-500'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${highlight ? 'bg-blue-400' : 'bg-slate-600'}`} />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── CTA bottom ── */}
        <div className="max-w-5xl w-full mt-6 animate-slide-up">
          <div className="card bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20 text-center py-8">
            <h2 className="text-xl font-bold text-slate-100 mb-2">
              Prêt à analyser votre GEO-readiness ?
            </h2>
            <p className="text-slate-400 text-sm mb-6">
              Entrez l'URL de votre site et obtenez un rapport complet en moins d'une minute.
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="btn-primary"
            >
              Analyser mon site →
            </button>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-slate-600 text-xs">
        GEO Analyzer — Outil d'analyse Generative Engine Optimization · Seomaniak.ma
      </footer>
    </div>
  );
}
