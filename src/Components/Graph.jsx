import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { useTheme } from '../Context/ThemeContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const Graph = ({ graphData }) => {
  const { theme } = useTheme();

  const data = useMemo(
    () => ({
      labels: graphData.map((point) => `${point.second}s`),
      datasets: [
        {
          label: 'Net WPM',
          data: graphData.map((point) => point.wpm),
          borderColor: theme.main,
          backgroundColor: `${theme.main}1c`,
          borderWidth: 2.25,
          fill: true,
          tension: 0.36,
          pointRadius: 0,
          pointHoverRadius: 4,
          pointHoverBackgroundColor: theme.main,
          pointHoverBorderColor: theme.bg,
          pointHoverBorderWidth: 2,
          order: 2,
        },
        {
          label: 'Raw WPM',
          data: graphData.map((point) => point.raw),
          borderColor: theme.muted,
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderDash: [4, 4],
          fill: false,
          tension: 0.36,
          pointRadius: 0,
          pointHoverRadius: 3.5,
          pointHoverBackgroundColor: theme.muted,
          order: 3,
        },
        {
          label: 'Errors',
          data: graphData.map((point) => (point.errors > 0 ? point.errors : null)),
          borderColor: theme.error,
          backgroundColor: theme.error,
          showLine: false,
          pointStyle: 'circle',
          pointRadius: 4,
          pointHoverRadius: 5.5,
          spanGaps: false,
          yAxisID: 'yErrors',
          order: 1,
        },
      ],
    }),
    [graphData, theme]
  );

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 380,
      },
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: true,
          align: 'end',
          labels: {
            color: theme.muted,
            boxWidth: 8,
            boxHeight: 8,
            usePointStyle: true,
            pointStyle: 'circle',
            padding: 16,
            font: {
              family: "'Geist', sans-serif",
              size: 11.5,
              weight: '500',
            },
            generateLabels: (chart) =>
              chart.data.datasets.map((dataset, i) => ({
                text: dataset.label,
                fillStyle: dataset.borderColor,
                strokeStyle: dataset.borderColor,
                lineWidth: 0,
                hidden: !chart.isDatasetVisible(i),
                datasetIndex: i,
                fontColor: theme.muted,
                pointStyle: 'circle',
              })),
          },
        },
        tooltip: {
          backgroundColor: theme.tooltipBg,
          titleColor: theme.tooltipText,
          bodyColor: theme.tooltipText,
          borderColor: theme.borderStrong,
          borderWidth: 1,
          padding: 10,
          cornerRadius: 10,
          displayColors: true,
          titleFont: {
            family: "'Geist Mono', monospace",
            size: 11.5,
            weight: '600',
          },
          bodyFont: {
            family: "'Geist Mono', monospace",
            size: 11.5,
          },
        },
      },
      scales: {
        x: {
          border: {
            display: false,
          },
          ticks: {
            color: theme.muted,
            maxTicksLimit: 10,
            font: {
              family: "'Geist Mono', monospace",
              size: 11,
            },
          },
          grid: {
            display: false,
          },
        },
        y: {
          beginAtZero: true,
          border: {
            display: false,
          },
          ticks: {
            color: theme.muted,
            maxTicksLimit: 5,
            font: {
              family: "'Geist Mono', monospace",
              size: 11,
            },
          },
          grid: {
            color: theme.isLight ? 'rgba(24, 26, 31, 0.06)' : 'rgba(255, 255, 255, 0.055)',
          },
        },
        yErrors: {
          position: 'right',
          beginAtZero: true,
          suggestedMax: 4,
          border: {
            display: false,
          },
          ticks: {
            color: theme.error,
            precision: 0,
            maxTicksLimit: 4,
            font: {
              family: "'Geist Mono', monospace",
              size: 10.5,
            },
          },
          grid: {
            display: false,
          },
        },
      },
    }),
    [theme]
  );

  return (
    <div className="chart-inner">
      {graphData.length === 0 ? (
        <div className="chart-empty">No timeline data captured for this run.</div>
      ) : (
        <Line data={data} options={options} />
      )}
    </div>
  );
};

export default Graph;
