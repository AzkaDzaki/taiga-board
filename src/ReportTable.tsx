import React from 'react';
import type { UserStory, Task, Epic } from './types';

interface ReportTableProps {
  userStories: UserStory[];
  tasks: Task[];
  epics: Epic[];
}

interface TableRow {
  key: string;
  summary: string;
  status: string;
  category: string;
  subtasks: number;
  completion: number;
  progress: number;
}

const ReportTable: React.FC<ReportTableProps> = ({ userStories, tasks, epics }) => {
  // Create a map of epics for lookup
  const epicMap = new Map(epics.map(epic => [epic.id, epic]));
  
  // Create table data from user stories
  const tableData: TableRow[] = userStories.map(story => {
    // Get tasks for this user story
    const storyTasks = tasks.filter(task => task.user_story === story.ref);
    const completedTasks = storyTasks.filter(task => 
      task.status === 'Done' || task.is_closed === 'True' || task.is_closed === 'true'
    );
    
    // Get category from epics
    const epicIds = story.epics ? story.epics.replace(/[[\]]/g, '').split(',').map(id => id.trim()) : [];
    let category = 'N/A';
    if (epicIds.length > 0 && epicIds[0] && epicMap.has(epicIds[0])) {
      const epic = epicMap.get(epicIds[0]);
      if (epic) {
        // Extract category from epic subject (e.g., "2.2 AI - Platform Capability" -> "AI")
        const match = epic.subject.match(/\b([A-Z]+)\b/);
        category = match ? match[1] : epic.subject.substring(0, 10);
      }
    }
    
    const progress = storyTasks.length > 0 ? Math.round((completedTasks.length / storyTasks.length) * 100) : 0;
    
    return {
      key: story.ref,
      summary: story.subject,
      status: story.status,
      category,
      subtasks: storyTasks.length,
      completion: completedTasks.length,
      progress
    };
  });

  const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'done':
        return '#4CAF50';
      case 'in progress':
        return '#2196F3';
      case 'in qa':
        return '#FF9800';
      case 'to do':
        return '#757575';
      default:
        return '#9E9E9E';
    }
  };

  const getProgressBarColor = (progress: number): string => {
    if (progress === 100) return '#4CAF50';
    if (progress >= 75) return '#8BC34A';
    if (progress >= 50) return '#FFC107';
    if (progress >= 25) return '#FF9800';
    return '#F44336';
  };

  return (
    <div className="report-table-container">
      <h3>User Story Progress Report</h3>
      <div className="table-wrapper">
        <table className="report-table">
          <thead>
            <tr>
              <th>User Story Key</th>
              <th>Summary</th>
              <th>Status</th>
              <th>Category</th>
              <th>Subtasks</th>
              <th>Completion</th>
              <th>Progress</th>
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, index) => (
              <tr key={index}>
                <td className="key-cell">{row.key}</td>
                <td className="summary-cell" title={row.summary}>
                  {row.summary.length > 50 ? `${row.summary.substring(0, 50)}...` : row.summary}
                </td>
                <td>
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(row.status) }}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="category-cell">{row.category}</td>
                <td className="number-cell">{row.subtasks}</td>
                <td className="number-cell">{row.completion}</td>
                <td className="progress-cell">
                  <div className="progress-container">
                    <div 
                      className="progress-bar"
                      style={{ 
                        width: `${row.progress}%`,
                        backgroundColor: getProgressBarColor(row.progress)
                      }}
                    />
                    <span className="progress-text">{row.progress}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tableData.length === 0 && (
        <div className="no-data">
          <p>No user stories found in the data.</p>
        </div>
      )}
    </div>
  );
};

export default ReportTable;