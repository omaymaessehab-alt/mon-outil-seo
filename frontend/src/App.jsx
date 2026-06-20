import { useState, useEffect, useRef } from 'react';
import HomePage from './components/HomePage';
import LoadingScreen from './components/LoadingScreen';
import ResultsDashboard from './components/ResultsDashboard';

const API_BASE = '/api';

export default function App() {
  const [view, setView]           = useState('home');   // 'home' | 'loading' | 'results'
  const [analyseId, setAnalyseId] = useState(null);
  const [data, setData]           = useState(null);
  const [error, setError]         = useState(null);
  const pollRef                   = useRef(null);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const poll = (id) => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const res  = await fetch(`${API_BASE}/analysis/${id}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Erreur API');

        if (json.analyse.statut === 'terminee') {
          stopPolling();
          setData(json);
          setView('results');
        } else if (json.analyse.statut === 'erreur') {
          stopPolling();
          const reason = json.analyse.titre_page;
          setError(reason || 'L\'analyse a échoué. Vérifiez que l\'URL est accessible et réessayez.');
          setView('home');
        }
      } catch (e) {
        console.error('Polling error:', e);
      }
    }, 2500);
  };

  useEffect(() => () => stopPolling(), []);

  const handleAnalyze = async (url) => {
    setError(null);
    setView('loading');
    try {
      const res  = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.errors?.[0]?.msg || json.error || 'Erreur');
      setAnalyseId(json.analyseId);
      poll(json.analyseId);
    } catch (e) {
      setError(e.message);
      setView('home');
    }
  };

  const handleReset = () => {
    stopPolling();
    setView('home');
    setData(null);
    setAnalyseId(null);
    setError(null);
  };

  if (view === 'loading') return <LoadingScreen />;
  if (view === 'results' && data) return <ResultsDashboard data={data} onReset={handleReset} />;
  return <HomePage onAnalyze={handleAnalyze} error={error} />;
}
