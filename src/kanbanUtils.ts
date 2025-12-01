import type { Epic, UserStory, Task, Issue, KanbanMetrics, IdleItem, AssigneeWorkload, EpicProgress } from './types';

// Calculate days between two dates
const getDaysBetween = (date1: string, date2: string): number => {
  if (!date1 || !date2) return 0;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Get current week and last week date ranges
const getWeekRanges = () => {
  const now = new Date();
  const currentWeekStart = new Date(now.setDate(now.getDate() - now.getDay()));
  const currentWeekEnd = new Date(currentWeekStart);
  currentWeekEnd.setDate(currentWeekEnd.getDate() + 6);
  
  const lastWeekStart = new Date(currentWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  const lastWeekEnd = new Date(lastWeekStart);
  lastWeekEnd.setDate(lastWeekEnd.getDate() + 6);

  return {
    thisWeek: { start: currentWeekStart, end: currentWeekEnd },
    lastWeek: { start: lastWeekStart, end: lastWeekEnd }
  };
};

// Check if date is within a week range
const isDateInWeek = (dateStr: string, weekStart: Date, weekEnd: Date): boolean => {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  return date >= weekStart && date <= weekEnd;
};

// Calculate weekly throughput
export const calculateWeeklyThroughput = (userStories: UserStory[], tasks: Task[], useWeeklyFilter: boolean = false): KanbanMetrics['weeklyThroughput'] => {
  if (!useWeeklyFilter) {
    // Show all-time data
    const completedStories = userStories.filter(story => story.is_closed === 'True').length;
    const completedTasks = tasks.filter(task => task.is_closed === 'True').length;
    const totalCompleted = completedStories + completedTasks;
    
    return { 
      thisWeek: totalCompleted, 
      lastWeek: 0, 
      changePercent: 0 
    };
  }
  
  const weeks = getWeekRanges();
  
  // Count completed user stories and tasks
  const completedStories = userStories.filter(story => story.is_closed === 'True' && story.finish_date);
  const completedTasks = tasks.filter(task => task.is_closed === 'True' && task.finished_date);
  
  const thisWeekStories = completedStories.filter(story => 
    isDateInWeek(story.finish_date, weeks.thisWeek.start, weeks.thisWeek.end)
  ).length;
  
  const thisWeekTasks = completedTasks.filter(task => 
    isDateInWeek(task.finished_date, weeks.thisWeek.start, weeks.thisWeek.end)
  ).length;
  
  const lastWeekStories = completedStories.filter(story => 
    isDateInWeek(story.finish_date, weeks.lastWeek.start, weeks.lastWeek.end)
  ).length;
  
  const lastWeekTasks = completedTasks.filter(task => 
    isDateInWeek(task.finished_date, weeks.lastWeek.start, weeks.lastWeek.end)
  ).length;
  
  const thisWeek = thisWeekStories + thisWeekTasks;
  const lastWeek = lastWeekStories + lastWeekTasks;
  const changePercent = lastWeek > 0 ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100) : 0;
  
  return { thisWeek, lastWeek, changePercent };
};

// Calculate WIP counts
export const calculateWIPCounts = (userStories: UserStory[], tasks: Task[]): KanbanMetrics['wipCounts'] => {
  const allItems = [...userStories, ...tasks];
  
  return {
    toDo: allItems.filter(item => item.status.toLowerCase().includes('to do') || item.status.toLowerCase() === 'new').length,
    inProgress: allItems.filter(item => item.status.toLowerCase().includes('progress') || item.status.toLowerCase() === 'doing').length,
    testing: allItems.filter(item => item.status.toLowerCase().includes('qa') || item.status.toLowerCase().includes('test')).length,
    done: allItems.filter(item => item.status.toLowerCase() === 'done' || item.is_closed === 'True').length
  };
};

// Calculate cycle time
export const calculateCycleTime = (tasks: Task[], useWeeklyFilter: boolean = false): KanbanMetrics['cycleTime'] => {
  if (!useWeeklyFilter) {
    // Show all-time average cycle time
    const completedTasks = tasks.filter(task => task.is_closed === 'True' && task.finished_date && task.created_date);
    
    if (completedTasks.length === 0) {
      return { thisWeek: 0, lastWeek: 0, improvement: 0 };
    }
    
    const totalDays = completedTasks.reduce((sum, task) => {
      return sum + getDaysBetween(task.created_date, task.finished_date);
    }, 0);
    
    const avgCycleTime = Math.round((totalDays / completedTasks.length) * 10) / 10;
    
    return { 
      thisWeek: avgCycleTime, 
      lastWeek: 0, 
      improvement: 0 
    };
  }
  
  const weeks = getWeekRanges();
  const completedTasks = tasks.filter(task => task.is_closed === 'True' && task.finished_date && task.created_date);
  
  const thisWeekTasks = completedTasks.filter(task => 
    isDateInWeek(task.finished_date, weeks.thisWeek.start, weeks.thisWeek.end)
  );
  
  const lastWeekTasks = completedTasks.filter(task => 
    isDateInWeek(task.finished_date, weeks.lastWeek.start, weeks.lastWeek.end)
  );
  
  const calculateAvgCycleTime = (taskList: Task[]): number => {
    if (taskList.length === 0) return 0;
    const totalDays = taskList.reduce((sum, task) => {
      return sum + getDaysBetween(task.created_date, task.finished_date);
    }, 0);
    return Math.round((totalDays / taskList.length) * 10) / 10; // Round to 1 decimal
  };
  
  const thisWeek = calculateAvgCycleTime(thisWeekTasks);
  const lastWeek = calculateAvgCycleTime(lastWeekTasks);
  const improvement = lastWeek > 0 ? Math.round(((lastWeek - thisWeek) / lastWeek) * 100) : 0;
  
  return { thisWeek, lastWeek, improvement };
};

// Identify idle items (items with no recent activity - tasks: 3+ days, stories: 5+ days, issues: 2+ days)
export const identifyIdleItems = (userStories: UserStory[], tasks: Task[], issues: Issue[]): IdleItem[] => {
  const idleItems: IdleItem[] = [];
  const now = new Date();
  
  // Check tasks for idle items (no activity for 3+ days)
  tasks.forEach(task => {
    if (task.is_closed !== 'True' && task.status.toLowerCase() !== 'done') {
      const daysSinceUpdate = getDaysBetween(task.modified_date, now.toISOString());
      if (daysSinceUpdate > 3) { // Consider idle if no activity for 3+ days
        idleItems.push({
          id: task.id,
          ref: task.ref,
          subject: task.subject,
          idleReason: 'No activity for ' + daysSinceUpdate + ' days - needs attention',
          assignee: task.assigned_to_full_name || 'Unassigned',
          daysIdle: daysSinceUpdate,
          type: 'task'
        });
      }
    }
  });
  
  // Check user stories for idle items (no activity for 5+ days - longer cycle allowed)
  userStories.forEach(story => {
    if (story.is_closed !== 'True' && story.status.toLowerCase() !== 'done') {
      const daysSinceUpdate = getDaysBetween(story.modified_date, now.toISOString());
      if (daysSinceUpdate > 5) { // Stories can have longer cycles
        idleItems.push({
          id: story.id,
          ref: story.ref,
          subject: story.subject,
          idleReason: 'No activity for ' + daysSinceUpdate + ' days - review progress',
          assignee: story.assigned_to_full_name || 'Unassigned',
          daysIdle: daysSinceUpdate,
          type: 'story'
        });
      }
    }
  });
  
  // Check issues for idle items (no activity for 2+ days - should be resolved quickly)
  issues.forEach(issue => {
    if (issue.is_closed !== 'True' && issue.status.toLowerCase() !== 'done') {
      const daysSinceUpdate = getDaysBetween(issue.modified_date, now.toISOString());
      if (daysSinceUpdate > 2) { // Issues should be resolved quickly
        idleItems.push({
          id: issue.id,
          ref: issue.ref,
          subject: issue.subject,
          idleReason: 'Issue idle for ' + daysSinceUpdate + ' days - urgent resolution needed',
          assignee: issue.assigned_to_full_name || 'Unassigned',
          daysIdle: daysSinceUpdate,
          type: 'issue'
        });
      }
    }
  });
  
  return idleItems.sort((a, b) => b.daysIdle - a.daysIdle);
};

// Calculate workload by assignee
export const calculateWorkloadByAssignee = (userStories: UserStory[], tasks: Task[], useWeeklyFilter: boolean = false): AssigneeWorkload[] => {
  const workloadMap = new Map<string, AssigneeWorkload>();
  const weeks = getWeekRanges();
  
  // Process tasks
  tasks.forEach(task => {
    const assignee = task.assigned_to_full_name || 'Unassigned';
    
    if (!workloadMap.has(assignee)) {
      workloadMap.set(assignee, { assignee, activeTasks: 0, completed: 0, idle: 0 });
    }
    
    const workload = workloadMap.get(assignee)!;
    
    if (task.is_closed === 'True') {
      if (!useWeeklyFilter || (task.finished_date && isDateInWeek(task.finished_date, weeks.thisWeek.start, weeks.thisWeek.end))) {
        workload.completed++;
      }
    } else {
      workload.activeTasks++;
      
      // Check if idle (no activity for 3+ days)
      const daysSinceUpdate = getDaysBetween(task.modified_date, new Date().toISOString());
      if (daysSinceUpdate > 3) {
        workload.idle++;
      }
    }
  });
  
  // Process user stories
  userStories.forEach(story => {
    const assignee = story.assigned_to_full_name || 'Unassigned';
    
    if (!workloadMap.has(assignee)) {
      workloadMap.set(assignee, { assignee, activeTasks: 0, completed: 0, idle: 0 });
    }
    
    const workload = workloadMap.get(assignee)!;
    
    if (story.is_closed === 'True') {
      if (!useWeeklyFilter || (story.finish_date && isDateInWeek(story.finish_date, weeks.thisWeek.start, weeks.thisWeek.end))) {
        workload.completed++;
      }
    } else {
      workload.activeTasks++;
      
      // Check if idle (no activity for 5+ days)
      const daysSinceUpdate = getDaysBetween(story.modified_date, new Date().toISOString());
      if (daysSinceUpdate > 5) {
        workload.idle++;
      }
    }
  });
  
  return Array.from(workloadMap.values()).sort((a, b) => b.activeTasks - a.activeTasks);
};

// Calculate epic progress based on actual task completion within user stories
export const calculateEpicProgress = (epics: Epic[], userStories: UserStory[], tasks: Task[]): EpicProgress[] => {
  return epics.map(epic => {
    // Get related user story refs from epic
    const relatedStoryRefs = epic.related_user_stories ? epic.related_user_stories.split(',').map(ref => ref.trim()) : [];
    
    // Filter out empty strings
    const validStoryRefs = relatedStoryRefs.filter(ref => ref && ref !== '');
    
    // Find related stories (handle both "patb#" format and plain ref numbers)
    const relatedStories = userStories.filter(story => {
      return validStoryRefs.some(ref => {
        // Check both formats: "patb#123" and "123"
        return ref === `patb#${story.ref}` || ref === story.ref.toString();
      });
    });
    
    if (relatedStories.length === 0 || validStoryRefs.length === 0) {
      // Epic has no related user stories or empty related_user_stories
      return {
        epic: epic.ref,
        subject: epic.subject,
        completionPercent: 0,
        doneItems: 0,
        totalItems: 0,
        status: epic.status
      };
    }
    
    // Calculate progress based on tasks within these user stories
    let totalTasks = 0;
    let completedTasks = 0;
    let hasAnyTasks = false;
    
    relatedStories.forEach(story => {
      // Get tasks for this user story
      const storyTaskRefs = story.tasks ? story.tasks.split(',').map(ref => ref.trim()).filter(ref => ref && ref !== '') : [];
      const storyTasks = tasks.filter(task => storyTaskRefs.includes(task.ref.toString()));
      
      if (storyTasks.length > 0) {
        // This story has tasks - calculate task-based progress
        hasAnyTasks = true;
        const completedStoryTasks = storyTasks.filter(task => task.is_closed === 'True').length;
        totalTasks += storyTasks.length;
        completedTasks += completedStoryTasks;
      } else {
        // No tasks for this story - use story completion status only if story is actually completed
        totalTasks += 1; // Count the story itself as one unit
        if (story.is_closed === 'True' || story.status.toLowerCase() === 'done') {
          completedTasks += 1;
        }
        // Note: For stories that are not completed (In Progress, To Do, etc.) we give 0% credit
        // since there are no actual completed tasks to show progress
      }
    });
    
    // If epic has stories but no actual completed work (no closed tasks and no closed stories), 
    // show 0% progress even if some stories are "in progress"
    if (!hasAnyTasks) {
      // No tasks exist, check if any stories are actually completed
      const completedStories = relatedStories.filter(story => 
        story.is_closed === 'True' || story.status.toLowerCase() === 'done'
      ).length;
      
      if (completedStories === 0) {
        // No completed stories and no tasks = 0% progress
        return {
          epic: epic.ref,
          subject: epic.subject,
          completionPercent: 0,
          doneItems: 0,
          totalItems: relatedStories.length,
          status: epic.status
        };
      }
    }
    
    const completionPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    return {
      epic: epic.ref,
      subject: epic.subject,
      completionPercent,
      doneItems: Math.round(completedTasks),
      totalItems: totalTasks,
      status: epic.status
    };
  }).sort((a, b) => b.completionPercent - a.completionPercent);
};

// Main function to calculate all Kanban metrics
export const calculateKanbanMetrics = (epics: Epic[], userStories: UserStory[], tasks: Task[], issues: Issue[], useWeeklyFilter: boolean = false): KanbanMetrics => {
  return {
    weeklyThroughput: calculateWeeklyThroughput(userStories, tasks, useWeeklyFilter),
    wipCounts: calculateWIPCounts(userStories, tasks),
    cycleTime: calculateCycleTime(tasks, useWeeklyFilter),
    idleItems: identifyIdleItems(userStories, tasks, issues),
    workloadByAssignee: calculateWorkloadByAssignee(userStories, tasks, useWeeklyFilter),
    epicProgress: calculateEpicProgress(epics, userStories, tasks)
  };
};