import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const AXE_LABELS = {
  citations: 'Citations',
  autorite:  'Autorité',
  fraicheur: 'Fraîcheur',
  schema:    'Données Struct.',
  eeat:      'E-E-A-T',
};

export default function GEORadarChart({ axes }) {
  const ordered = ['citations', 'autorite', 'fraicheur', 'schema', 'eeat'];
  const labels  = ordered.map((k) => AXE_LABELS[k]);
  const values  = ordered.map((k) => {
    const row = axes.find((a) => a.axe_type === k);
    return row ? row.score_valeur : 0;
  });

  const data = {
    labels,
    datasets: [
      {
        label: 'Score GEO',
        data: values,
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        borderColor: 'rgba(59, 130, 246, 0.8)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
        pointRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.raw}/100`,
        },
      },
    },
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 25,
          color: '#64748b',
          font: { size: 10 },
          backdropColor: 'transparent',
        },
        grid:       { color: 'rgba(100,116,139,0.2)' },
        angleLines: { color: 'rgba(100,116,139,0.2)' },
        pointLabels: {
          color: '#94a3b8',
          font: { size: 11, weight: '500' },
        },
      },
    },
  };

  return (
    <div className="flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <Radar data={data} options={options} />
      </div>
    </div>
  );
}
