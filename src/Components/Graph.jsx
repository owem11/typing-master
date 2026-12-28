import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { useTheme } from '../Context/ThemeContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Graph = ({ graphData }) => {
  const { theme } = useTheme();

  const data = useMemo(() => ({
    labels: graphData.map((point) => point.second),
    datasets: [
      {
        data: graphData.map((point) => point.wpm),
        label: 'WPM',
        borderColor: theme.main,
        backgroundColor: theme.main,
        tension: 0.25,
      },
      {
        data: graphData.map((point) => point.raw),
        label: 'Raw',
        borderColor: theme.sub,
        backgroundColor: theme.sub,
        borderDash: [4, 4],
        tension: 0.25,
      },
      {
        data: graphData.map((point) => point.errors),
        label: 'Errors',
        borderColor: theme.error,
        backgroundColor: theme.error,
        showLine: false,
        pointRadius: graphData.map((point) => (point.errors > 0 ? 4 : 0)),
        yAxisID: 'yErrors',
      },
    ],
  }), [graphData, theme]);

  const options = useMemo(() => ({
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        labels: {
          color: theme.text,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: theme.sub,
        },
        grid: {
          color: `${theme.sub}33`,
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          color: theme.sub,
        },
        grid: {
          color: `${theme.sub}33`,
        },
      },
      yErrors: {
        position: 'right',
        beginAtZero: true,
        ticks: {
          color: theme.error,
          precision: 0,
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  }), [theme]);

  return (
    <div style={{ width: '100%' }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default Graph;