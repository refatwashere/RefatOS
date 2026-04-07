import LessonPlannerPanel from '../lesson-planner/Panel.jsx';
import ReminderCenterPanel from '../reminder-center/Panel.jsx';
import ResourceVaultPanel from '../resource-vault/Panel.jsx';
import ScheduleOrganizerPanel from '../schedule-organizer/Panel.jsx';
import WorksheetDesignerPanel from '../worksheet-designer/Panel.jsx';

export const frontendModules = [
  {
    id: 'schedule-organizer',
    title: 'Schedule Organizer',
    category: 'planning',
    description: 'View and manage class periods, routines, and weekly flow.',
    icon: 'Calendar',
    allowedRoles: ['teacher', 'admin'],
    panel: ScheduleOrganizerPanel
  },
  {
    id: 'reminder-center',
    title: 'Reminder Center',
    category: 'productivity',
    description: 'Track deadlines, recurring tasks, and linked prep reminders.',
    icon: 'Reminders',
    allowedRoles: ['teacher', 'admin'],
    panel: ReminderCenterPanel
  },
  {
    id: 'lesson-planner',
    title: 'Lesson Planner',
    category: 'planning',
    description: 'Draft lesson flows with objectives, duration, and teaching focus.',
    icon: 'Lessons',
    allowedRoles: ['teacher', 'admin'],
    panel: LessonPlannerPanel
  },
  {
    id: 'worksheet-designer',
    title: 'Worksheet Designer',
    category: 'content-creation',
    description: 'Prepare worksheet structures and export polished files.',
    icon: 'Worksheets',
    allowedRoles: ['teacher', 'admin'],
    panel: WorksheetDesignerPanel
  },
  {
    id: 'resource-vault',
    title: 'Resource Vault',
    category: 'library',
    description: 'Store and tag teaching attachments, source notes, and reusable files.',
    icon: 'Vault',
    allowedRoles: ['teacher', 'admin'],
    panel: ResourceVaultPanel
  }
];
