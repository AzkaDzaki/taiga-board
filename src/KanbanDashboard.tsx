import React, { useState } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import type {  Epic, UserStory, Task, Issue } from './types';
import { calculateKanbanMetrics } from './kanbanUtils';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title
);

interface KanbanDashboardProps {
  epics: Epic[];
  userStories: UserStory[];
  tasks: Task[];
  issues: Issue[];
}

const KanbanDashboard: React.FC<KanbanDashboardProps> = ({ epics, userStories, tasks, issues }) => {
  const [useWeeklyFilter, setUseWeeklyFilter] = useState(false);
  
  // Calculate metrics based on filter state
  const metrics = calculateKanbanMetrics(epics, userStories, tasks, issues, useWeeklyFilter);
  // Color scheme for Kanban states
  const kanbanColors = {
    toDo: '#e5e7eb',
    inProgress: '#3b82f6',
    testing: '#f59e0b',
    done: '#10b981',
    blocked: '#ef4444'
  };

  // WIP Chart Data
  const wipChartData = {
    labels: ['To Do', 'In Progress', 'Testing', 'Done'],
    datasets: [{
      data: [
        metrics.wipCounts.toDo,
        metrics.wipCounts.inProgress,
        metrics.wipCounts.testing,
        metrics.wipCounts.done
      ],
      backgroundColor: [
        kanbanColors.toDo,
        kanbanColors.inProgress,
        kanbanColors.testing,
        kanbanColors.done
      ],
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  // Cycle Time Chart Data
  const cycleTimeData = {
    labels: ['Last Week', 'This Week'],
    datasets: [{
      label: 'Average Cycle Time (days)',
      data: [metrics.cycleTime.lastWeek, metrics.cycleTime.thisWeek],
      backgroundColor: [kanbanColors.inProgress, kanbanColors.done],
      borderColor: [kanbanColors.inProgress, kanbanColors.done],
      borderWidth: 1
    }]
  };

  // Workload Chart Data
  const workloadData = {
    labels: metrics.workloadByAssignee.slice(0, 8).map(w => w.assignee.split(' ')[0]), // First name only
    datasets: [
      {
        label: 'Active Tasks',
        data: metrics.workloadByAssignee.slice(0, 8).map(w => w.activeTasks),
        backgroundColor: kanbanColors.inProgress,
      },
      {
        label: 'Completed This Week',
        data: metrics.workloadByAssignee.slice(0, 8).map(w => w.completed),
        backgroundColor: kanbanColors.done,
      },
      {
        label: 'Idle Items',
        data: metrics.workloadByAssignee.slice(0, 8).map(w => w.idle),
        backgroundColor: kanbanColors.blocked,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: { size: 12 }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff'
      }
    },
    scales: {
      x: {
        grid: { color: '#f3f4f6' },
        ticks: { color: '#6b7280' }
      },
      y: {
        beginAtZero: true,
        grid: { color: '#f3f4f6' },
        ticks: { color: '#6b7280' }
      }
    }
  };

  return (
    <div className="kanban-dashboard">
      <div className="dashboard-header">
        <h2>📊 Kanban Performance Dashboard</h2>
        <p className="dashboard-subtitle">Focus on flow efficiency, throughput, and continuous improvement</p>
        
        {/* Filter Toggle */}
        <div className="filter-controls">
          <label className="filter-toggle">
            <input 
              type="checkbox" 
              checked={useWeeklyFilter}
              onChange={(e) => setUseWeeklyFilter(e.target.checked)}
            />
            <span className="filter-label">Show weekly data only</span>
          </label>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card throughput">
          <div className="kpi-header">
            <h3>{useWeeklyFilter ? 'Weekly' : 'Total'} Throughput</h3>
            <span className="kpi-icon">🚀</span>
          </div>
          <div className="kpi-main">
            <span className="kpi-value">{metrics.weeklyThroughput.thisWeek}</span>
            <span className="kpi-label">{useWeeklyFilter ? 'This Week' : 'Completed Items'}</span>
          </div>
          <div className="kpi-comparison">
            {useWeeklyFilter ? (
              <>
                <span className="kpi-trend">Last week: {metrics.weeklyThroughput.lastWeek}</span>
                <span className={`kpi-change ${metrics.weeklyThroughput.changePercent >= 0 ? 'positive' : 'negative'}`}>
                  {metrics.weeklyThroughput.changePercent >= 0 ? '+' : ''}{metrics.weeklyThroughput.changePercent}%
                </span>
              </>
            ) : (
              <>
                <span className="kpi-trend">All-time total</span>
                <span className="kpi-change neutral">Complete</span>
              </>
            )}
          </div>
        </div>

        <div className="kpi-card cycle-time">
          <div className="kpi-header">
            <h3>Average Cycle Time</h3>
            <span className="kpi-icon">⏱️</span>
          </div>
          <div className="kpi-main">
            <span className="kpi-value">{metrics.cycleTime.thisWeek}</span>
            <span className="kpi-label">Days</span>
          </div>
          <div className="kpi-comparison">
            {useWeeklyFilter ? (
              <>
                <span className="kpi-trend">Last week: {metrics.cycleTime.lastWeek} days</span>
                <span className={`kpi-change ${metrics.cycleTime.improvement >= 0 ? 'positive' : 'negative'}`}>
                  {metrics.cycleTime.improvement >= 0 ? '+' : ''}{metrics.cycleTime.improvement}% improvement
                </span>
              </>
            ) : (
              <>
                <span className="kpi-trend">All-time average</span>
                <span className="kpi-change neutral">Overall performance</span>
              </>
            )}
          </div>
        </div>

        <div className="kpi-card wip">
          <div className="kpi-header">
            <h3>Work in Progress</h3>
            <span className="kpi-icon">🔄</span>
          </div>
          <div className="kpi-main">
            <span className="kpi-value">{metrics.wipCounts.inProgress}</span>
            <span className="kpi-label">Active Items</span>
          </div>
          <div className="kpi-comparison">
            <span className="kpi-trend">Testing: {metrics.wipCounts.testing}</span>
            <span className="kpi-change neutral">Flow stability</span>
          </div>
        </div>

        <div className="kpi-card idle-items">
          <div className="kpi-header">
            <h3>Idle Items</h3>
            <span className="kpi-icon">😴</span>
          </div>
          <div className="kpi-main">
            <span className="kpi-value">{metrics.idleItems.length}</span>
            <span className="kpi-label">No Recent Activity</span>
          </div>
          <div className="kpi-comparison">
            <span className="kpi-trend">Tasks: 3+ days, Stories: 5+ days, Issues: 2+ days</span>
            <span className={`kpi-change ${metrics.idleItems.length === 0 ? 'positive' : 'negative'}`}>
              {metrics.idleItems.length === 0 ? 'All active' : 'Review needed'}
            </span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-row">
          <div className="chart-container">
            <h3>Work in Progress Distribution</h3>
            <Doughnut data={wipChartData} options={chartOptions} />
          </div>
          <div className="chart-container">
            <h3>Cycle Time Trend</h3>
            <Bar data={cycleTimeData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-container full-width">
          <h3>Team {useWeeklyFilter ? 'Weekly' : 'Overall'} Workload Distribution</h3>
          <Bar data={workloadData} options={chartOptions} />
        </div>
      </div>

      {/* Data Tables */}
      <div className="tables-section">
        {/* Idle Items Table */}
        {metrics.idleItems.length > 0 && (
          <div className="table-container">
            <h3>😴 Idle Items (No Recent Activity)</h3>
            <div className="idle-items-description">
              <p>Items with no activity: <strong>Tasks</strong> (3+ days), <strong>Stories</strong> (5+ days), <strong>Issues</strong> (2+ days)</p>
            </div>
            <div className="table-wrapper">
              <table className="data-table idle-table">
                <thead>
                  <tr>
                    <th>Ref</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Assignee</th>
                    <th>Idle Reason</th>
                    <th>Days Idle</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.idleItems.slice(0, 10).map(idleItem => (
                    <tr key={idleItem.id}>
                      <td className="ref-cell">#{idleItem.ref}</td>
                      <td className="subject-cell">{idleItem.subject}</td>
                      <td>
                        <span className={`type-badge ${idleItem.type}`}>
                          {idleItem.type.charAt(0).toUpperCase() + idleItem.type.slice(1)}
                        </span>
                      </td>
                      <td>{idleItem.assignee}</td>
                      <td className="reason-cell">{idleItem.idleReason}</td>
                      <td className="days-cell">
                        <span className={`days-badge ${idleItem.daysIdle > 7 ? 'critical' : idleItem.daysIdle > 3 ? 'warning' : 'normal'}`}>
                          {idleItem.daysIdle} days
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Epic Progress Table */}
        <div className="table-container">
          <h3>🎯 Epic Progress Overview</h3>
          <div className="epic-progress-description">
            <p>Progress calculated based on <strong>actual task completion</strong> within user stories. Stories without tasks use status-based scoring.</p>
          </div>
          <div className="table-wrapper">
            <table className="data-table epic-table">
              <thead>
                <tr>
                  <th>Epic</th>
                  <th>Subject</th>
                  <th>Completion</th>
                  <th>Progress</th>
                  <th>Tasks/Items</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {metrics.epicProgress.map(epic => (
                  <tr key={epic.epic}>
                    <td className="ref-cell">#{epic.epic}</td>
                    <td className="subject-cell">{epic.subject}</td>
                    <td className="completion-cell">{epic.completionPercent}%</td>
                    <td className="progress-cell">
                      <div className="progress-bar-container">
                        <div 
                          className="progress-bar-fill"
                          style={{ 
                            width: `${epic.completionPercent}%`,
                            backgroundColor: epic.completionPercent === 100 ? kanbanColors.done : 
                                           epic.completionPercent > 50 ? kanbanColors.testing : 
                                           kanbanColors.inProgress
                          }}
                        />
                        <span className="progress-text">{epic.completionPercent}%</span>
                      </div>
                    </td>
                    <td className="items-cell">{epic.doneItems} / {epic.totalItems}</td>
                    <td>
                      <span className={`status-badge ${epic.status.toLowerCase().replace(' ', '-')}`}>
                        {epic.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Team Workload Table */}
        <div className="table-container">
          <h3>👥 Team Workload Analysis</h3>
          <div className="table-wrapper">
            <table className="data-table workload-table">
              <thead>
                <tr>
                  <th>Team Member</th>
                  <th>Active Tasks</th>
                  <th>Completed This Week</th>
                  <th>Idle Items</th>
                  <th>Load Status</th>
                </tr>
              </thead>
              <tbody>
                {metrics.workloadByAssignee.map(workload => (
                  <tr key={workload.assignee}>
                    <td className="assignee-cell">{workload.assignee}</td>
                    <td className="number-cell">{workload.activeTasks}</td>
                    <td className="number-cell">{workload.completed}</td>
                    <td className="number-cell">{workload.idle}</td>
                    <td>
                      <span className={`load-badge ${
                        workload.activeTasks > 8 ? 'overloaded' : 
                        workload.activeTasks > 5 ? 'busy' : 
                        workload.activeTasks > 2 ? 'normal' : 'light'
                      }`}>
                        {workload.activeTasks > 8 ? 'Overloaded' : 
                         workload.activeTasks > 5 ? 'Busy' : 
                         workload.activeTasks > 2 ? 'Normal' : 'Light'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KanbanDashboard;