import { useState } from 'react';

const FEATURES = [
  { icon: '🎯', title: 'Scores par LLM', desc: 'ChatGPT, Gemini et Perplexity évalués individuellement' },
  { icon: '📊', title: '5 Axes GEO',     desc: 'Citations, Autorité, Fraîcheur, Schema, E-E-A-T' },
  { icon: '🤖', title: 'Recommandations IA', desc: '5 recommandations actionnables générées par intelligence artificielle' },
  { icon: '📄', title: 'Export PDF',     desc: 'Rapport complet prêt à partager avec vos clients' },
];

export default function HomePage({ onAnalyze, error }) {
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
      <header className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-sm font-bold">G</div>
          <span className="font-bold text-lg tracking-tight">GEO Analyzer</span>
          <span className="ml-auto text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full">Bêta</span>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="max-w-3xl w-full text-center space-y-6 animate-fade-in">
          <div className="inline-flex items-center gap-2 text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
            Optimisez votre présence dans les moteurs génératifs
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
            Analysez votre{' '}
            <span className="bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              GEO-readiness
            </span>
          </h1>

          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Évaluez comment ChatGPT, Gemini et Perplexity perçoivent votre site et obtenez des recommandations concrètes pour maximiser votre citabilité.
          </p>

          {/* Search form */}
          <form onSubmit={handleSubmit} className="mt-8">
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
                className="btn-primary whitespace-nowrap flex items-center gap-2"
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
                  <>Analyser →</>
                )}
              </button>
            </div>
          </form>

          <p className="text-slate-500 text-xs">
            Analyse complète en ~30-60 secondes • Aucune inscription requise
          </p>
        </div>

        {/* Features */}
        <div className="max-w-4xl w-full mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card hover:border-slate-600 transition-colors duration-200">
              <div className="text-2xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-sm text-slate-100 mb-1">{f.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* GEO Axes explanation */}
        <div className="max-w-4xl w-full mt-8">
          <div className="card">
            <h2 className="font-semibold text-slate-200 mb-4">Les 5 axes GEO évalués</h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {[
                { axe: 'Citations',          color: 'blue',   desc: 'Sources, stats & références' },
                { axe: 'Autorité',           color: 'purple', desc: 'E-E-A-T & backlinks' },
                { axe: 'Fraîcheur',          color: 'green',  desc: 'Dates & mise à jour' },
                { axe: 'Données structurées',color: 'orange', desc: 'Schema.org & JSON-LD' },
                { axe: 'E-E-A-T',            color: 'pink',   desc: 'Expérience & fiabilité' },
              ].map((item) => (
                <div key={item.axe} className="text-center p-3 bg-slate-800/50 rounded-xl">
                  <div className={`text-xs font-semibold text-${item.color}-400 mb-1`}>{item.axe}</div>
                  <div className="text-xs text-slate-500">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 text-center text-slate-600 text-xs">
        GEO Analyzer — Outil d'analyse Generative Engine Optimization
      </footer>
    </div>
  );
}
