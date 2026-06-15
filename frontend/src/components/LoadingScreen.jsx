import { useState, useEffect } from 'react';

const STEPS = [
  { id: 1, label: 'Scraping du site web',          icon: '🌐', duration: 8000  },
  { id: 2, label: 'Analyse des 5 axes GEO',         icon: '📊', duration: 10000 },
  { id: 3, label: 'Détection des mots-clés',        icon: '🔍', duration: 5000  },
  { id: 4, label: 'Évaluation par les LLMs',        icon: '🤖', duration: 8000  },
  { id: 5, label: 'Génération des recommandations', icon: '✨', duration: 5000  },
];

export default function LoadingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress]       = useState(0);
  const [dots, setDots]               = useState('');

  useEffect(() => {
    const total = STEPS.reduce((a, s) => a + s.duration, 0);
    let elapsed = 0;
    let stepIdx = 0;

    const advanceStep = () => {
      if (stepIdx < STEPS.length) {
        setCurrentStep(stepIdx);
        const timer = setTimeout(() => {
          elapsed += STEPS[stepIdx].duration;
          stepIdx++;
          advanceStep();
        }, STEPS[stepIdx].duration);
        return () => clearTimeout(timer);
      }
    };

    const cleanup = advanceStep();

    const progInterval = setInterval(() => {
      elapsed += 100;
      setProgress(Math.min(95, Math.round((elapsed / total) * 100)));
    }, 100);

    const dotsInterval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 500);

    return () => {
      cleanup?.();
      clearInterval(progInterval);
      clearInterval(dotsInterval);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-lg w-full space-y-8 animate-fade-in">
        {/* Logo */}
        <div className="text-center">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl font-bold mb-4 animate-pulse-slow">
            G
          </div>
          <h2 className="text-xl font-semibold text-slate-100">Analyse GEO en cours{dots}</h2>
          <p className="text-slate-400 text-sm mt-1">Cela prend généralement 30 à 60 secondes</p>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Progression</span>
            <span>{progress}%</span>
          </div>
          <div className="score-bar-track">
            <div
              className="score-bar-fill bg-gradient-to-r from-blue-500 to-purple-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {STEPS.map((step, idx) => {
            const status =
              idx < currentStep  ? 'done'
              : idx === currentStep ? 'active'
              : 'pending';
            return (
              <div
                key={step.id}
                className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-300
                  ${status === 'active'  ? 'bg-blue-500/10 border border-blue-500/30'
                  : status === 'done'   ? 'bg-slate-800/50 border border-slate-700/30 opacity-60'
                  : 'border border-transparent opacity-30'}`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0
                  ${status === 'done'   ? 'bg-green-500/20 text-green-400'
                  : status === 'active' ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-slate-700/50 text-slate-500'}`}>
                  {status === 'done' ? '✓' : step.icon}
                </div>
                <span className={`text-sm font-medium ${
                  status === 'active' ? 'text-slate-100'
                  : status === 'done' ? 'text-slate-400'
                  : 'text-slate-600'
                }`}>
                  {step.label}
                  {status === 'active' && (
                    <span className="ml-2 inline-block w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                  )}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-600">
          Ne fermez pas cette page pendant l'analyse
        </p>
      </div>
    </div>
  );
}
