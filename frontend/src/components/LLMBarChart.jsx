import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const LLM_META = {
  chatgpt:    { label: 'ChatGPT',    color: 'rgba(16,163,127,0.8)',  border: 'rgba(16,163,127,1)' },
  gemini:     { label: 'Gemini',     color: 'rgba(66,133,244,0.8)',  border: 'rgba(66,133,244,1)' },
  perplexity: { label: 'Perplexity', color: 'rgba(139,92,246,0.8)',  border: 'rgba(139,92,246,1)' },
};

export default function LLMBarChart({ llms }) {
  const ordered = ['chatgpt', 'gemini', 'perplexity'];
  const rows    = ordered.map((k) => llms.find((r) => r.llm_type === k)).filter(Boolean);

  const data = {
    labels: rows.map((r) => LLM_META[r.llm_type]?.label || r.llm_type),
    datasets: [
      {
        label: 'Score de citabilité',
        data:  rows.map((r) => r.score_valeur),
        backgroundColor: rows.map((r) => LLM_META[r.llm_type]?.color  || 'rgba(99,102,241,0.8)'),
        borderColor:     rows.map((r) => LLM_META[r.llm_type]?.border || 'rgba(99,102,241,1)'),
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: { label: (ctx) => ` ${ctx.raw}/100` },
      },
    },
    scales: {
      x: {
        grid:  { display: false },
        ticks: { color: '#94a3b8', font: { size: 12, weight: '600' } },
        border: { display: false },
      },
      y: {
        min: 0,
        max: 100,
        grid:  { color: 'rgba(100,116,139,0.15)' },
        ticks: { color: '#64748b', font: { size: 10 }, stepSize: 25 },
        border: { display: false },
      },
    },
  };

  return (
    <div className="p-4">
      <Bar data={data} options={options} />
    </div>
  );
}
