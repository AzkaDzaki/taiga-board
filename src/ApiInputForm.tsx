import React, { useState } from 'react';
import type { ApiUrls } from './types';

interface ApiInputFormProps {
  onGenerate: (urls: ApiUrls) => void;
}

const ApiInputForm: React.FC<ApiInputFormProps> = ({ onGenerate }) => {
  const [urls, setUrls] = useState<ApiUrls>({
    epics: '',
    userStories: '',
    tasks: '',
    issues: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUrls(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(urls);
  };

  return (
    <form onSubmit={handleSubmit} className="api-form">
      <h2>Enter API URLs for CSV Downloads</h2>
      <p>Note: Ensure the APIs allow cross-origin requests or use a CORS proxy if needed.</p>
      <div className="form-group">
        <label htmlFor="epics">Epics API URL:</label>
        <input
          type="url"
          id="epics"
          name="epics"
          value={urls.epics}
          onChange={handleChange}
          placeholder="https://example.com/api/epics/csv"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="userStories">User Stories API URL:</label>
        <input
          type="url"
          id="userStories"
          name="userStories"
          value={urls.userStories}
          onChange={handleChange}
          placeholder="https://example.com/api/userstories/csv"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="tasks">Tasks API URL:</label>
        <input
          type="url"
          id="tasks"
          name="tasks"
          value={urls.tasks}
          onChange={handleChange}
          placeholder="https://example.com/api/tasks/csv"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="issues">Issues API URL:</label>
        <input
          type="url"
          id="issues"
          name="issues"
          value={urls.issues}
          onChange={handleChange}
          placeholder="https://example.com/api/issues/csv"
          required
        />
      </div>
      <button type="submit" className="generate-btn">Generate Report</button>
    </form>
  );
};

export default ApiInputForm;