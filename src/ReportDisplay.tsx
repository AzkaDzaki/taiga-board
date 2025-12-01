import React from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import type { TooltipItem } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import ReportTable from './ReportTable';
import type { Epic, UserStory, Task, Issue } from './types';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

interface ReportDisplayProps {
  epics: Epic[];
  userStories: UserStory[];
  tasks: Task[];
  issues: Issue[];
}

// Clean, professional color palette
const CHART_COLORS = {
  'To Do': '#cbd5e1',
  'In Progress': '#60a5fa', 
  'In QA': '#fbbf24',
  'Done': '#34d399',
  'Closed': '#22c55e',
  'Open': '#f87171',
  'default': '#9ca3af'
};

const ReportDisplay: React.FC<ReportDisplayProps> = ({ epics, userStories, tasks, issues }) => {
  // Aggregate data for charts
  const epicStatusData = epics.reduce((acc, epic) => {
    acc[epic.status] = (acc[epic.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const userStoryStatusData = userStories.reduce((acc, story) => {
    acc[story.status] = (acc[story.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const taskStatusData = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const issueStatusData = issues.reduce((acc, issue) => {
    acc[issue.status] = (acc[issue.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const createPieData = (data: Record<string, number>) => {
    const labels = Object.keys(data);
    return {
      labels,
      datasets: [
        {
          data: Object.values(data),
          backgroundColor: labels.map(label => CHART_COLORS[label as keyof typeof CHART_COLORS] || CHART_COLORS.default),
          borderColor: labels.map(label => CHART_COLORS[label as keyof typeof CHART_COLORS] || CHART_COLORS.default),
          borderWidth: 1,
        },
      ],
    };
  };

  const createBarData = (data: Record<string, number>) => {
    const labels = Object.keys(data);
    return {
      labels,
      datasets: [
        {
          label: 'Count',
          data: Object.values(data),
          backgroundColor: labels.map(label => CHART_COLORS[label as keyof typeof CHART_COLORS] || CHART_COLORS.default),
          borderColor: labels.map(label => CHART_COLORS[label as keyof typeof CHART_COLORS] || CHART_COLORS.default),
          borderWidth: 1,
        },
      ],
    };
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        callbacks: {
          label: function(context: TooltipItem<'pie'>) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    },
  };

  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#e5e7eb',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        grid: {
          color: '#f3f4f6'
        },
        ticks: {
          color: '#6b7280'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#f3f4f6'
        },
        ticks: {
          color: '#6b7280'
        }
      },
    },
  };

  return (
    <div className="report-display">
      <h2>Weekly Report Dashboard</h2>

      <div className="summary-stats">
        <div className="stat-card">
          <h3>Total Epics</h3>
          <p>{epics.length}</p>
        </div>
        <div className="stat-card">
          <h3>Total User Stories</h3>
          <p>{userStories.length}</p>
        </div>
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <p>{tasks.length}</p>
        </div>
        <div className="stat-card">
          <h3>Total Issues</h3>
          <p>{issues.length}</p>
        </div>
      </div>

      <ReportTable userStories={userStories} tasks={tasks} epics={epics} />

      <div className="charts-container">
        <div className="chart">
          <h3>Epics by Status</h3>
          <Pie data={createPieData(epicStatusData)} options={pieOptions} />
        </div>

        <div className="chart">
          <h3>User Stories by Status</h3>
          <Bar data={createBarData(userStoryStatusData)} options={barOptions} />
        </div>

        <div className="chart">
          <h3>Tasks by Status</h3>
          <Pie data={createPieData(taskStatusData)} options={pieOptions} />
        </div>

        <div className="chart">
          <h3>Issues by Status</h3>
          <Bar data={createBarData(issueStatusData)} options={barOptions} />
        </div>
      </div>
    </div>
  );
};

export default ReportDisplay;