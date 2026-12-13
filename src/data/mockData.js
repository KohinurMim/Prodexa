export const dashboardStats = [
  {
    id: 'total-projects',
    label: 'Total Projects',
    value: '12',
    tone: 'indigo',
  },
  {
    id: 'active-projects',
    label: 'Active Projects',
    value: '8',
    tone: 'emerald',
  },
  {
    id: 'completed-tasks',
    label: 'Completed Tasks',
    value: '24',
    tone: 'amber',
  },
  {
    id: 'on-track',
    label: 'On Track',
    value: '92%',
    tone: 'violet',
  },
];

export const projectProgressSeries = [
  { label: 'Wk 1', progress: 22 },
  { label: 'Wk 2', progress: 35 },
  { label: 'Wk 3', progress: 31 },
  { label: 'Wk 4', progress: 48 },
  { label: 'Wk 5', progress: 59 },
  { label: 'Wk 6', progress: 68 },
];

export const upcomingDeadlines = [
  {
    id: 1,
    title: 'Final Report',
    dueText: 'Today, 5:00 PM',
    dotColor: '#EF4444',
  },
  {
    id: 2,
    title: 'UI Design Review',
    dueText: 'Tomorrow, 10:00 AM',
    dotColor: '#F59E0B',
  },
  {
    id: 3,
    title: 'API Integration',
    dueText: 'Dec 15, 2026',
    dotColor: '#5B4FE9',
  },
];

export const initialProjects = [
  {
    id: 'uniride',
    name: 'UniRide',
    subtitle: 'Bus tracking and travel assistance app',
    description:
      'A smart bus tracking app to help students and daily commuters find buses, routes and real-time locations.',
    category: 'University',
    progress: 68,
    barColor: '#5B4FE9',
    badgeBg: '#EEF0FF',
    badgeText: '#5B4FE9',
    members: ['KM', 'SA', 'RK'],
    dueDate: 'Dec 15, 2026',
    status: 'Active',
  },
  {
    id: 'prodexa-website',
    name: 'Prodexa Website',
    subtitle: 'Client workspace & landing portal',
    description:
      'Responsive web platform for managing sprints, team tasks, and real-time project progress.',
    category: 'Remote Work',
    progress: 92,
    barColor: '#16A34A',
    badgeBg: '#E6F7ED',
    badgeText: '#16A34A',
    members: ['RK', 'SS', 'MN'],
    dueDate: 'Dec 18, 2026',
    status: 'Active',
  },
  {
    id: 'ai-price-predictor',
    name: 'AI Price Predictor',
    subtitle: 'Research & ML forecasting model',
    description:
      'Data pipeline and predictive modeling workspace for tracking market prices and evaluation metrics.',
    category: 'Remote Job',
    progress: 45,
    barColor: '#F59E0B',
    badgeBg: '#FEF3C7',
    badgeText: '#D97706',
    members: ['SA', 'KM', 'MN'],
    dueDate: 'Dec 22, 2026',
    status: 'Active',
  },
  {
    id: 'secureher',
    name: 'SecureHer',
    subtitle: 'University safety & alert system',
    description:
      'Safety companion application focused on rapid alerts, location sharing, and emergency response.',
    category: 'University',
    progress: 78,
    barColor: '#0EA5E9',
    badgeBg: '#E0F2FE',
    badgeText: '#0284C7',
    members: ['RK', 'SA', 'SS'],
    dueDate: 'Dec 28, 2026',
    status: 'Active',
  },
];

export const defaultKanbanTasks = [
  {
    id: 't-1',
    title: 'Design route screen',
    priority: 'High',
    column: 'todo',
  },
  {
    id: 't-2',
    title: 'Setup Firebase Auth',
    priority: 'Medium',
    column: 'todo',
  },
  {
    id: 't-3',
    title: 'Fix map issue',
    priority: 'Low',
    column: 'todo',
  },
  {
    id: 't-4',
    title: 'Implement live tracking',
    priority: 'High',
    column: 'inProgress',
  },
  {
    id: 't-5',
    title: 'Add booking feature',
    priority: 'Medium',
    column: 'inProgress',
  },
  {
    id: 't-6',
    title: 'UI polish',
    priority: 'Low',
    column: 'inProgress',
  },
  {
    id: 't-7',
    title: 'Testing on devices',
    priority: 'High',
    column: 'review',
  },
  {
    id: 't-8',
    title: 'Prepare presentation',
    priority: 'Medium',
    column: 'review',
  },
];