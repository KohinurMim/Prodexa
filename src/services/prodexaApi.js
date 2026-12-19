import { requireSupabase } from '../lib/supabase';

function mapProject(project) {
  if (!project) return null;
  return {
    ...project,
    id: project.id,
    subtitle: project.subtitle || '',
    dueDate: project.due_date || '',
    barColor: project.bar_color || '#5B4FE9',
    badgeBg: project.badge_bg || '#EEF0FF',
    badgeText: project.badge_text || '#5B4FE9',
    members: Array.isArray(project.members) ? project.members : [],
  };
}

function toDatabaseProject(project) {
  return {
    name: project.name,
    subtitle: project.subtitle,
    description: project.description,
    category: project.category,
    progress: project.progress,
    due_date: project.dueDate,
    status: project.status,
    bar_color: project.barColor,
    badge_bg: project.badgeBg,
    badge_text: project.badgeText,
    members: project.members,
  };
}

export async function getProjects() {
  const { data, error } = await requireSupabase()
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(mapProject);
}

export async function getProject(projectId) {
  const { data, error } = await requireSupabase()
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .single();
  if (error) throw error;
  return mapProject(data);
}

export async function createProject(project) {
  const { data, error } = await requireSupabase()
    .from('projects')
    .insert(toDatabaseProject(project))
    .select('*')
    .single();
  if (error) throw error;
  return mapProject(data);
}

export async function updateProject(projectId, project) {
  const { data, error } = await requireSupabase()
    .from('projects')
    .update(toDatabaseProject(project))
    .eq('id', projectId)
    .select('*')
    .single();
  if (error) throw error;
  return mapProject(data);
}

export async function deleteProject(projectId) {
  const { error } = await requireSupabase()
    .from('projects')
    .delete()
    .eq('id', projectId);
  if (error) throw error;
}

function mapProjectTask(task) {
  return {
    ...task,
    column: task.status,
  };
}

export async function getProjectTasks(projectId) {
  const { data, error } = await requireSupabase()
    .from('project_tasks')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map(mapProjectTask);
}

export async function createProjectTask(projectId, task) {
  const { data, error } = await requireSupabase()
    .from('project_tasks')
    .insert({
      project_id: projectId,
      title: task.title,
      priority: task.priority,
      status: task.column,
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapProjectTask(data);
}

export async function updateProjectTask(taskId, updates) {
  const { data, error } = await requireSupabase()
    .from('project_tasks')
    .update({ status: updates.column })
    .eq('id', taskId)
    .select('*')
    .single();
  if (error) throw error;
  return mapProjectTask(data);
}

export function canEditWorkspace(role) {
  return role === 'Admin' || role === 'Project Manager' || role === 'Member';
}