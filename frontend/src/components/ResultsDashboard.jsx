import { useRef } from 'react';
import { ScoreGauge, ScoreBar } from './ScoreGauge';
import GEORadarChart from './GEORadarChart';
import LLMBarChart from './LLMBarChart';
import RecommendationCard from './RecommendationCard';
import KeywordsList from './KeywordsList';

const AXE_META = {
  citations: { label: 'Citations',           icon: '📖', desc: 'Sources, stats, références' },
  autorite:  { label: 'Autorité',            icon: '🏆', desc: 'E-E-A-T, backlinks, réputation' },
  fraicheur: { label: 'Fraîcheur',           icon: '📅', desc: 'Dates de publication et MAJ' },
  schema:    { label: 'Données Structurées', icon: '🔧', desc: 'Schema.org, JSON-LD, Open Graph' },
  eeat:      { label: 'E-E-A-T',            icon: '🛡️', desc: 'Expérience, expertise, confiance' },
};

const LLM_META = {
  chatgpt:    { label: 'ChatGPT',    icon: '💬', color: '#10a37f' },
  gemini:     { label: 'Gemini',     icon: '✦',  color: '#4285f4' },
  perplexity: { label: 'Perplexity', icon: '⚡', color: '#8b5cf6' },
};

const scoreColor = (s) => s >= 70 ? '#22c55e' : s >= 45 ? '#eab308' : '#ef4444';

export default function ResultsDashboard({ data, onReset, onHistory }) {
  const dashRef = useRef(null);
  const { analyse, scores, recommandations, mots_cles } = data;

  const globalScore = analyse.score_global;
  const llms        = scores.llms || [];
  const axes        = scores.axes || [];

  const handleExportPDF = async () => {
    const { default: jsPDF }      = await import('jspdf');
    const { default: html2canvas } = await import('html2canvas');

    const canvas = await html2canvas(dashRef.current, {
      backgroundColor: '#020617',
      scale: 1.5,
      useCORS: true,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf     = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pdfW    = pdf.internal.pageSize.getWidth();
    const pdfH    = (canvas.height * pdfW) / canvas.width;
    const pageH   = pdf.internal.pageSize.getHeight();

    let y = 0;
    while (y < pdfH) {
      if (y > 0) pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, -y, pdfW, pdfH);
      y += pageH;
    }

    const domain = new URL(analyse.url_analysee).hostname.replace('www.', '');
    pdf.save(`GEO-Analyse-${domain}-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="min-h-screen">
      {/* Sticky header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <button
            onClick={onReset}
            className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm"
          >
            ← Nouvelle analyse
          </button>
          <div className="flex-1 min-w-0 hidden sm:block">
            <p className="text-xs text-slate-500 truncate">{analyse.url_analysee}</p>
          </div>
          {onHistory && (
            <button
              onClick={onHistory}
              className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="hidden sm:inline">Historique</span>
            </button>
          )}
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium px-4 py-2 rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exporter PDF
          </button>
        </div>
      </header>

      <div ref={dashRef} className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Page title */}
        <div className="animate-slide-up">
          <h1 className="text-2xl font-bold text-slate-100">Rapport d'analyse GEO</h1>
          <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
            <span className="truncate">{analyse.url_analysee}</span>
            <span className="text-slate-600">·</span>
            <span className="flex-shrink-0">{new Date(analyse.date_analyse).toLocaleDateString('fr-FR', { dateStyle: 'long' })}</span>
          </p>
          {analyse.titre_page && (
            <p className="text-slate-500 text-xs mt-1 italic">«{analyse.titre_page}»</p>
          )}
        </div>

        {/* Global score + LLM scores */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-slide-up" style={{ animationDelay: '80ms' }}>
          {/* Global gauge */}
          <div className="card flex flex-col items-center justify-center text-center lg:col-span-1">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Score Global GEO</p>
            <ScoreGauge score={globalScore} label="Score GEO" size="lg" />
          </div>

          {/* LLM cards */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {['chatgpt', 'gemini', 'perplexity'].map((type) => {
              const row  = llms.find((r) => r.llm_type === type);
              const meta = LLM_META[type];
              const s    = row?.score_valeur ?? 0;
              return (
                <div key={type} className="card flex flex-col items-center text-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{meta.icon}</span>
                    <span className="font-semibold text-sm" style={{ color: meta.color }}>{meta.label}</span>
                  </div>
                  <ScoreGauge score={s} size="sm" label="" />
                  <ScoreBar score={s} label="Citabilité" color={meta.color} />
                </div>
              );
            })}
          </div>
        </div>

        {/* LLM bar chart */}
        <div className="card animate-slide-up" style={{ animationDelay: '120ms' }}>
          <h2 className="text-sm font-semibold text-slate-300 mb-1">Scores de citabilité par LLM</h2>
          <p className="text-xs text-slate-500 mb-4">Probabilité que chaque moteur génératif cite votre contenu</p>
          <LLMBarChart llms={llms} />
        </div>

        {/* GEO Axes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slide-up" style={{ animationDelay: '160ms' }}>
          {/* Radar chart */}
          <div className="card">
            <h2 className="text-sm font-semibold text-slate-300 mb-1">Vue radar — 5 axes GEO</h2>
            <p className="text-xs text-slate-500 mb-2">Performance relative sur chaque dimension</p>
            <GEORadarChart axes={axes} />
          </div>

          {/* Axes bars */}
          <div className="card space-y-4">
            <h2 className="text-sm font-semibold text-slate-300">Détail par axe GEO</h2>
            {['citations', 'autorite', 'fraicheur', 'schema', 'eeat'].map((key) => {
              const row  = axes.find((a) => a.axe_type === key);
              const meta = AXE_META[key];
              const s    = row?.score_valeur ?? 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{meta.icon}</span>
                    <span className="text-xs text-slate-400">{meta.desc}</span>
                  </div>
                  <ScoreBar score={s} label={meta.label} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recommendations */}
        {recommandations?.length > 0 && (
          <div className="animate-slide-up" style={{ animationDelay: '200ms' }}>
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-100">Recommandations actionnables</h2>
              <p className="text-slate-400 text-sm">Générées par IA sur la base de votre analyse</p>
            </div>
            <div className="space-y-4">
              {recommandations.map((rec, i) => (
                <RecommendationCard key={rec.id_reco || i} rec={rec} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* Keywords */}
        {mots_cles?.length > 0 && (
          <div className="card animate-slide-up" style={{ animationDelay: '240ms' }}>
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-slate-300">Mots-clés détectés</h2>
              <p className="text-xs text-slate-500">Thématiques et termes clés identifiés sur la page</p>
            </div>
            <KeywordsList keywords={mots_cles} />
          </div>
        )}

        {/* Footer note */}
        <div className="text-center text-xs text-slate-600 pb-4">
          Rapport généré par GEO Analyzer · {new Date().toLocaleDateString('fr-FR')}
        </div>
      </div>
    </div>
  );
}
