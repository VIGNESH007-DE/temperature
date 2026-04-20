// ============================================
// Temperature History Chart Component
// ============================================
// Displays temperature history using Chart.js line chart
// with color-coded data points based on source and threshold.

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { BarChart3 } from 'lucide-react';
import { useTemperatureMonitor } from '../context/TemperatureMonitorContext';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function TemperatureChart() {
  const { history } = useTemperatureMonitor();

  // Reverse history to show chronological order (oldest to newest)
  const chartData = [...history].reverse().slice(-20);

  // Prepare chart data
  const data = {
    labels: chartData.map((record) => {
      const time = record.time || new Date(record.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return time;
    }),
    datasets: [
      {
        label: 'Temperature (°C)',
        data: chartData.map((record) => record.temperature),
        borderColor: (ctx: any) => {
          const value = ctx.raw;
          if (value > 24) return '#ef4444';
          if (value > 18) return '#22c55e';
          return '#3b82f6';
        },
        backgroundColor: (ctx: any) => {
          const chart = ctx.chart;
          const { ctx: canvasCtx, chartArea } = chart;
          if (!chartArea) return 'rgba(59, 130, 246, 0.1)';
          const gradient = canvasCtx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(239, 68, 68, 0.15)');
          gradient.addColorStop(0.48, 'rgba(34, 197, 94, 0.1)');
          gradient.addColorStop(1, 'rgba(59, 130, 246, 0.05)');
          return gradient;
        },
        pointBackgroundColor: chartData.map((record) => {
          if (record.temperature > 24) return '#ef4444';
          if (record.temperature > 18) return '#22c55e';
          return '#3b82f6';
        }),
        pointBorderColor: chartData.map((record) => {
          if (record.temperature > 24) return '#ef4444';
          if (record.temperature > 18) return '#22c55e';
          return '#3b82f6';
        }),
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  // Chart options
  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#94a3b8',
        bodyColor: '#ffffff',
        borderColor: 'rgba(148, 163, 184, 0.2)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        displayColors: false,
        callbacks: {
          title: (items) => {
            const index = items[0].dataIndex;
            const record = chartData[index];
            return record ? `${record.date} ${record.time}` : '';
          },
          label: (item) => {
            const index = item.dataIndex;
            const record = chartData[index];
            const temp = item.raw as number;
            const status = temp > 24 ? '⚠ HIGH' : '✅ Normal';
            return [
              `Temperature: ${temp}°C ${status}`,
              `Source: ${record?.source || 'Unknown'}`,
            ];
          },
        },
      },
      // Threshold annotation drawn manually
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(148, 163, 184, 0.05)',
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 11,
          },
          maxRotation: 45,
          minRotation: 0,
        },
        border: {
          display: false,
        },
      },
      y: {
        grid: {
          color: 'rgba(148, 163, 184, 0.08)',
        },
        border: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 11,
          },
          callback: (value) => `${value}°C`,
        },
        suggestedMin: 10,
        suggestedMax: 40,
      },
    },
    animation: {
      duration: 750,
      easing: 'easeInOutQuart',
    },
  };

  // Custom threshold line plugin
  const thresholdPlugin = {
    id: 'thresholdLine',
    afterDraw: (chart: any) => {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea) return;

      const y = scales.y.getPixelForValue(24);
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.moveTo(chartArea.left, y);
      ctx.lineTo(chartArea.right, y);
      ctx.stroke();

      ctx.fillStyle = 'rgba(239, 68, 68, 0.6)';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'right';
      ctx.fillText('Alert: 24°C', chartArea.right - 4, y - 6);
      ctx.restore();
    },
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50 shadow-xl backdrop-blur-sm p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-purple-400" />
          <h2 className="text-lg font-semibold text-white">Temperature History</h2>
        </div>
        <span className="text-xs text-slate-400">
          Last {chartData.length} readings
        </span>
      </div>

      {/* Chart */}
      <div className="h-64 sm:h-80">
        {chartData.length > 0 ? (
          <Line data={data} options={options} plugins={[thresholdPlugin]} />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-400">No history data yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Temperature readings will appear here
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
