import { requireSupabase } from '../lib/supabase';

function requireIdentifier(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`${label} is required.`);
  }

  return value.trim();
}

export async function getProjectMembers(projectId) {
  const normalizedProjectId = requireIdentifier(projectId, 'Project ID');
  const { data, error } = await requireSupabase().rpc('get_project_members', {
    p_project_id: normalizedProjectId,
  });

  if (error) throw error;
  return data ?? [];
}

export async function getAssignableProjectMembers(projectId) {
  const normalizedProjectId = requireIdentifier(projectId, 'Project ID');
  const { data, error } = await requireSupabase().rpc(
    'get_assignable_project_members',
    { p_project_id: normalizedProjectId }
  );

  if (error) throw error;
  return data ?? [];
}

export async function assignProjectMember(projectId, userId) {
  const normalizedProjectId = requireIdentifier(projectId, 'Project ID');
  const normalizedUserId = requireIdentifier(userId, 'User ID');
  const { data, error } = await requireSupabase()
    .from('project_members')
    .insert({
      project_id: normalizedProjectId,
      user_id: normalizedUserId,
    })
    .select('project_id, user_id, assigned_by, assigned_at')
    .single();

  if (error) throw error;
  return data;
}

export async function removeProjectMember(projectId, userId) {
  const normalizedProjectId = requireIdentifier(projectId, 'Project ID');
  const normalizedUserId = requireIdentifier(userId, 'User ID');
  const { data, error } = await requireSupabase()
    .from('project_members')
    .delete()
    .eq('project_id', normalizedProjectId)
    .eq('user_id', normalizedUserId)
    .select('project_id, user_id')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Project member assignment not found.');
  return data;
}
