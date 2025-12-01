# Taiga Weekly Report Generator

A React application that generates weekly reports from Taiga project management data. It fetches CSV data from four APIs (epics, user stories, tasks, issues) and displays interactive charts and statistics.

## Features

- Input forms for API URLs
- Fetches and parses CSV data from Taiga APIs
- Displays summary statistics
- Interactive charts using Recharts:
  - Pie charts for status distributions
  - Bar charts for detailed breakdowns
- Responsive design
- Sample data loading for testing

## Installation

1. Clone the repository
2. Navigate to the project directory: `cd taiga-report-app`
3. Install dependencies: `npm install`
4. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update the API URLs in `.env` with your actual Taiga API endpoints:
     ```
     VITE_EPICS_API_URL=https://your-taiga-domain.com/api/v1/epics.csv
     VITE_USER_STORIES_API_URL=https://your-taiga-domain.com/api/v1/userstories.csv
     VITE_TASKS_API_URL=https://your-taiga-domain.com/api/v1/tasks.csv
     VITE_ISSUES_API_URL=https://your-taiga-domain.com/api/v1/issues.csv
     ```
5. Start the development server: `npm run dev`

## Usage

### Automatic Loading (Recommended)
If you have configured the environment variables in the `.env` file, the application will automatically fetch and display the report data when opened.

### Manual Input (Fallback)
If environment variables are not configured, you can:
1. Enter the API URLs manually in the form
2. Click "Generate Report" to fetch and display the data
3. Alternatively, click "Load Sample Data" to see the report with sample data

### Available Actions
When viewing a report, you can:
- **Refresh Data**: Reload data from the configured API endpoints
- **Manual Input**: Switch to manual URL input mode
- **Load Sample Data**: View the report with sample data for testing

## Sample Report Output

![Taiga Report Sample](https://raw.githubusercontent.com/user-attachments/assets/sample-taiga-report.png)

The application generates comprehensive reports displaying project data in a tabular format with the following information:
- **Key**: Unique identifier for each user story (e.g., 784, 862, 863)
- **Summary**: Brief description of the user story or task
- **Status**: Current state (In QA, In Progress, To Do, Done)
- **Category**: Project category or epic (e.g., KMS, TGPT)
- **Subtasks**: Number of associated subtasks
- **Completion**: Number of completed subtasks
- **Progress**: Visual progress bar showing completion percentage

## API Requirements

The APIs should return CSV data in the following formats:

- **Epics**: id, ref, subject, description, owner, owner_full_name, assigned_to, assigned_to_full_name, status, epics_order, client_requirement, team_requirement, attachments, tags, watchers, voters, created_date, modified_date, related_user_stories
- **User Stories**: id, ref, subject, description, sprint_id, sprint, sprint_estimated_start, sprint_estimated_finish, owner, owner_full_name, assigned_to, assigned_to_full_name, assigned_users, assigned_users_full_name, status, is_closed, swimlane, back-points, design-points, front-points, ux-points, total-points, backlog_order, sprint_order, kanban_order, created_date, modified_date, finish_date, client_requirement, team_requirement, attachments, generated_from_issue, generated_from_task, from_task_ref, external_reference, tasks, tags, watchers, voters, due_date, due_date_reason, epics
- **Tasks**: id, ref, subject, description, user_story, sprint_id, sprint, sprint_estimated_start, sprint_estimated_finish, owner, owner_full_name, assigned_to, assigned_to_full_name, status, is_iocaine, is_closed, us_order, taskboard_order, attachments, external_reference, tags, watchers, voters, created_date, modified_date, finished_date, due_date, due_date_reason, Training Activity, Activity Date, Start Time, Total Time Spent
- **Issues**: id, ref, subject, description, sprint_id, sprint, sprint_estimated_start, sprint_estimated_finish, owner, owner_full_name, assigned_to, assigned_to_full_name, status, severity, priority, type, is_closed, attachments, external_reference, tags, watchers, voters, created_date, modified_date, finished_date, due_date, due_date_reason, Training Activity, Activity Date, Start Time, Total Time Spent

## CORS Note

If the APIs don't allow cross-origin requests, you may need to use a CORS proxy or configure the server to allow requests from your domain.

## Technologies Used

- React 18
- TypeScript
- Vite
- Axios (for HTTP requests)
- PapaParse (for CSV parsing)
- Chart.js & react-chartjs-2 (for data visualization)
- CSS for styling

## Building for Production

Run `npm run build` to build the application for production.

## License

This project is licensed under the MIT License.
