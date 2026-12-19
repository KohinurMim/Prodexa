import { requireSupabase } from '../lib/supabase';

function requireIdentifier(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`${label} is required.`);
  }

  return value.trim();
}

export async function listTaskComments(projectId, taskId) {
  const normalizedProjectId = requireIdentifier(projectId, 'Project ID');
  const normalizedTaskId = requireIdentifier(taskId, 'Task ID');
  const { data, error } = await requireSupabase()
    .from('task_comments')
    .select(
      'id, project_id, task_id, user_id, content, created_at, profiles:user_id(id, email, full_name)'
    )
    .eq('project_id', normalizedProjectId)
    .eq('task_id', normalizedTaskId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function addTaskComment(projectId, taskId, content) {
  const normalizedProjectId = requireIdentifier(projectId, 'Project ID');
  const normalizedTaskId = requireIdentifier(taskId, 'Task ID');
  if (typeof content !== 'string' || !content.trim()) {
    throw new TypeError('Comment content is required.');
  }
  if (Array.from(content.trim()).length > 5000) {
    throw new RangeError('Comment content must be 5000 characters or fewer.');
  }

  const { data, error } = await requireSupabase()
    .from('task_comments')
    .insert({
      project_id: normalizedProjectId,
      task_id: normalizedTaskId,
      content: content.trim(),
    })
    .select(
      'id, project_id, task_id, user_id, content, created_at, profiles:user_id(id, email, full_name)'
    )
    .single();

  if (error) throw error;
  return data;
}

export async function deleteTaskComment(commentId) {
  const normalizedCommentId = requireIdentifier(commentId, 'Comment ID');
  const { data, error } = await requireSupabase()
    .from('task_comments')
    .delete()
    .eq('id', normalizedCommentId)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Task comment not found or you are not allowed to delete it.');
  return data;
}
