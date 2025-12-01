export interface Epic {
  id: string;
  ref: string;
  subject: string;
  description: string;
  owner: string;
  owner_full_name: string;
  assigned_to: string;
  assigned_to_full_name: string;
  status: string;
  epics_order: string;
  client_requirement: string;
  team_requirement: string;
  attachments: string;
  tags: string;
  watchers: string;
  voters: string;
  created_date: string;
  modified_date: string;
  related_user_stories: string;
}

export interface UserStory {
  id: string;
  ref: string;
  subject: string;
  description: string;
  sprint_id: string;
  sprint: string;
  sprint_estimated_start: string;
  sprint_estimated_finish: string;
  owner: string;
  owner_full_name: string;
  assigned_to: string;
  assigned_to_full_name: string;
  assigned_users: string;
  assigned_users_full_name: string;
  status: string;
  is_closed: string;
  swimlane: string;
  back_points: string;
  design_points: string;
  front_points: string;
  ux_points: string;
  total_points: string;
  backlog_order: string;
  sprint_order: string;
  kanban_order: string;
  created_date: string;
  modified_date: string;
  finish_date: string;
  client_requirement: string;
  team_requirement: string;
  attachments: string;
  generated_from_issue: string;
  generated_from_task: string;
  from_task_ref: string;
  external_reference: string;
  tasks: string;
  tags: string;
  watchers: string;
  voters: string;
  due_date: string;
  due_date_reason: string;
  epics: string;
}

export interface Task {
  id: string;
  ref: string;
  subject: string;
  description: string;
  user_story: string;
  sprint_id: string;
  sprint: string;
  sprint_estimated_start: string;
  sprint_estimated_finish: string;
  owner: string;
  owner_full_name: string;
  assigned_to: string;
  assigned_to_full_name: string;
  status: string;
  is_iocaine: string;
  is_closed: string;
  us_order: string;
  taskboard_order: string;
  attachments: string;
  external_reference: string;
  tags: string;
  watchers: string;
  voters: string;
  created_date: string;
  modified_date: string;
  finished_date: string;
  due_date: string;
  due_date_reason: string;
  Training_Activity: string;
  Activity_Date: string;
  Start_Time: string;
  Total_Time_Spent: string;
}

export interface Issue {
  id: string;
  ref: string;
  subject: string;
  description: string;
  sprint_id: string;
  sprint: string;
  sprint_estimated_start: string;
  sprint_estimated_finish: string;
  owner: string;
  owner_full_name: string;
  assigned_to: string;
  assigned_to_full_name: string;
  status: string;
  severity: string;
  priority: string;
  type: string;
  is_closed: string;
  attachments: string;
  external_reference: string;
  tags: string;
  watchers: string;
  voters: string;
  created_date: string;
  modified_date: string;
  finished_date: string;
  due_date: string;
  due_date_reason: string;
  Training_Activity: string;
  Activity_Date: string;
  Start_Time: string;
  Total_Time_Spent: string;
}

export interface ApiUrls {
  epics: string;
  userStories: string;
  tasks: string;
  issues: string;
}

// Kanban-specific types
export interface KanbanMetrics {
  weeklyThroughput: {
    thisWeek: number;
    lastWeek: number;
    changePercent: number;
  };
  wipCounts: {
    toDo: number;
    inProgress: number;
    testing: number;
    done: number;
  };
  cycleTime: {
    thisWeek: number;
    lastWeek: number;
    improvement: number;
  };
  idleItems: IdleItem[];
  workloadByAssignee: AssigneeWorkload[];
  epicProgress: EpicProgress[];
}

export interface IdleItem {
  id: string;
  ref: string;
  subject: string;
  idleReason: string;
  assignee: string;
  daysIdle: number;
  type: 'task' | 'story' | 'issue';
}

export interface AssigneeWorkload {
  assignee: string;
  activeTasks: number;
  completed: number;
  idle: number;
}

export interface EpicProgress {
  epic: string;
  subject: string;
  completionPercent: number;
  doneItems: number;
  totalItems: number;
  status: string;
}