import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Users,
  Plus,
  ChevronRight,
  ChevronLeft,
  X,
  Pencil,
  MessageCircle,
  Send,
  Trash2,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { useAuth } from '../contexts/AuthContext';
import {
  getProject,
  getProjectTasks,
  createProjectTask,
  updateProjectTask,
  updateProject,
  canEditWorkspace,
} from '../services/prodexaApi';
import {
  assignProjectMember,
  getAssignableProjectMembers,
  getProjectMembers,
  removeProjectMember,
} from '../services/projectAssignments';
import {
  addTaskComment,
  deleteTaskComment,
  listTaskComments,
} from '../services/taskComments';

const subTabs = ['Board', 'List', 'Timeline', 'Files', 'Settings'];

const columns = [
  { key: 'todo', label: 'To Do' },
  { key: 'inProgress', label: 'In Progress' },
  { key: 'review', label: 'Review' },
];

const priorityStyles = {
  High: 'bg-red-50 text-red-600 border-red-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function ProjectDetails() {
  const { projectId } = useParams();
  const { user, profile } = useAuth();
  const canEdit = canEditWorkspace(profile?.role);

  const [project, setProject] = useState(null);
  const [loadedProjectId, setLoadedProjectId] = useState(null);
  const [projectError, setProjectError] = useState('');
  const [savingProject, setSavingProject] = useState(false);

  const [activeTab, setActiveTab] = useState('Board');
  const [tasks, setTasks] = useState([]);
  const [loadedTasksProjectId, setLoadedTasksProjectId] = useState(null);
  const [taskError, setTaskError] = useState('');
  const [creatingTask, setCreatingTask] = useState(false);
  const [savingTaskId, setSavingTaskId] = useState(null);
  const [addingToColumn, setAddingToColumn] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [editDraft, setEditDraft] = useState(null);
  const [teamMembers, setTeamMembers] = useState(null);
  const [assignableMembers, setAssignableMembers] = useState([]);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [isTeamLoading, setIsTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [updatingMemberId, setUpdatingMemberId] = useState(null);
  const [commentTask, setCommentTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentDraft, setCommentDraft] = useState('');
  const [isCommentsLoading, setIsCommentsLoading] = useState(false);
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [commentsError, setCommentsError] = useState('');

  const openTeamModal = async () => {
    setIsTeamModalOpen(true);
    setIsTeamLoading(true);
    setTeamError('');
    setTeamMembers(null);
    setAssignableMembers([]);
    setSelectedMemberId('');

    try {
      const members = await getProjectMembers(project.id);
      setTeamMembers(members);
      if (canEdit) {
        setAssignableMembers(await getAssignableProjectMembers(project.id));
      }
    } catch (error) {
      setTeamError(error.message || "Unable to load this project's team.");
    } finally {
      setIsTeamLoading(false);
    }
  };

  const handleAssignProjectMember = async (event) => {
    event.preventDefault();
    if (!selectedMemberId) return;

    const member = assignableMembers.find((item) => item.id === selectedMemberId);
    if (!member) return;

    setTeamError('');
    setUpdatingMemberId(selectedMemberId);
    try {
      await assignProjectMember(project.id, selectedMemberId);
      setTeamMembers((current) => [
        ...(current ?? []),
        {
          user_id: member.id,
          email: member.email,
          full_name: member.full_name,
          role: member.role,
        },
      ]);
      setAssignableMembers((current) =>
        current.filter((item) => item.id !== selectedMemberId)
      );
      setSelectedMemberId('');
    } catch (error) {
      setTeamError(error.message || 'Unable to assign this team member.');
    } finally {
      setUpdatingMemberId(null);
    }
  };

  const handleRemoveProjectMember = async (member) => {
    setTeamError('');
    setUpdatingMemberId(member.user_id);
    try {
      await removeProjectMember(project.id, member.user_id);
      setTeamMembers((current) =>
        (current ?? []).filter((item) => item.user_id !== member.user_id)
      );
      setAssignableMembers((current) => [
        ...current,
        {
          id: member.user_id,
          email: member.email,
          full_name: member.full_name,
          role: member.role,
        },
      ]);
    } catch (error) {
      setTeamError(error.message || 'Unable to remove this team member.');
    } finally {
      setUpdatingMemberId(null);
    }
  };

  const openCommentsModal = async (task) => {
    setCommentTask(task);
    setComments([]);
    setCommentDraft('');
    setCommentsError('');
    setIsCommentsLoading(true);

    try {
      const nextComments = await listTaskComments(project.id, task.id);
      setComments(nextComments);
    } catch (error) {
      setCommentsError(error.message || 'Unable to load task comments.');
    } finally {
      setIsCommentsLoading(false);
    }
  };

  const closeCommentsModal = () => {
    if (isCommentSubmitting || deletingCommentId) return;
    setCommentTask(null);
    setCommentDraft('');
    setCommentsError('');
  };

  const handleAddTaskComment = async (event) => {
    event.preventDefault();
    if (!commentTask || !commentDraft.trim()) return;

    setCommentsError('');
    setIsCommentSubmitting(true);
    try {
      const comment = await addTaskComment(
        project.id,
        commentTask.id,
        commentDraft
      );
      setComments((current) => [...current, comment]);
      setCommentDraft('');
    } catch (error) {
      setCommentsError(error.message || 'Unable to add this comment.');
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  const handleDeleteTaskComment = async (commentId) => {
    setCommentsError('');
    setDeletingCommentId(commentId);
    try {
      await deleteTaskComment(commentId);
      setComments((current) =>
        current.filter((comment) => comment.id !== commentId)
      );
    } catch (error) {
      setCommentsError(error.message || 'Unable to delete this comment.');
    } finally {
      setDeletingCommentId(null);
    }
  };

  useEffect(() => {
    let active = true;

    getProject(projectId)
      .then((data) => {
        if (active) {
          setProject(data);
          setProjectError('');
        }
      })
      .catch((error) => {
        if (active) {
          setProject(null);
          setProjectError(error.message || 'Unable to load project.');
        }
      })
      .finally(() => {
        if (active) setLoadedProjectId(projectId);
      });

    getProjectTasks(projectId)
      .then((data) => {
        if (active) {
          setTasks(data);
          setTaskError('');
        }
      })
      .catch((error) => {
        if (active) {
          setTasks([]);
          setTaskError(error.message || 'Unable to load project tasks.');
        }
      })
      .finally(() => {
        if (active) setLoadedTasksProjectId(projectId);
      });

    return () => {
      active = false;
    };
  }, [projectId]);

  const loadingProject = loadedProjectId !== projectId;
  const loadingTasks = loadedTasksProjectId !== projectId;

  const moveTask = async (taskId, direction) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const order = columns.map((column) => column.key);
    const currentIdx = order.indexOf(task.column);
    const nextIdx =
      direction === 'next'
        ? Math.min(order.length - 1, currentIdx + 1)
        : Math.max(0, currentIdx - 1);
    const nextColumn = order[nextIdx];
    if (nextColumn === task.column) return;

    setSavingTaskId(taskId);
    setTaskError('');
    try {
      const updated = await updateProjectTask(taskId, { column: nextColumn });
      setTasks((current) =>
        current.map((item) => (item.id === taskId ? updated : item))
      );
    } catch (error) {
      setTaskError(error.message || 'Unable to move task.');
    } finally {
      setSavingTaskId(null);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !addingToColumn || !project) return;

    setCreatingTask(true);
    setTaskError('');
    try {
      const created = await createProjectTask(project.id, {
        title: newTaskTitle.trim(),
        priority: newTaskPriority,
        column: addingToColumn,
      });
      setTasks((current) => [...current, created]);
      setNewTaskTitle('');
      setNewTaskPriority('Medium');
      setAddingToColumn(null);
    } catch (error) {
      setTaskError(error.message || 'Unable to create task.');
    } finally {
      setCreatingTask(false);
    }
  };

  const handleSaveProjectEdit = async (e) => {
    e.preventDefault();
    if (!editDraft || !editDraft.name.trim()) return;
    setSavingProject(true);
    setProjectError('');
    try {
      const cleanProgress = Math.min(100, Math.max(0, Number(editDraft.progress) || 0));
      const updated = await updateProject(project.id, {
        ...project,
        name: editDraft.name.trim(),
        description: editDraft.description?.trim() || project.description,
        category: editDraft.category,
        status: editDraft.status,
        dueDate: editDraft.dueDate.trim() || project.dueDate,
        progress: cleanProgress,
      });
      setProject(updated);
      setEditDraft(null);
    } catch (error) {
      setProjectError(error.message || 'Unable to update project.');
    } finally {
      setSavingProject(false);
    }
  };

  if (loadingProject) {
    return (
      <AppShell pageTitle="Project">
        <div className="rounded-2xl border border-[#E6E8F0] bg-white p-10 text-center">
          <p className="text-sm font-semibold text-[#6E7180]">Loading project...</p>
        </div>
      </AppShell>
    );
  }

  if (!project) {
    return (
      <AppShell pageTitle="Project">
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700">
          {projectError || 'Project not found.'}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle={project.name}>
      <div className="space-y-6">
        {projectError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {projectError}
          </div>
        )}
        {taskError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {taskError}
          </div>
        )}
        {/* Back Link */}
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E7180] hover:text-[#1E202C] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </Link>
          <span className="rounded-full bg-[#E6F7ED] px-3 py-1 text-xs font-semibold text-[#16A34A]">
            {project.status || 'Active'}
          </span>
        </div>

        {/* Project Overview Banner */}
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-[#1E202C]">
                  {project.name}
                </h1>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditDraft({
                        name: project.name,
                        description: project.description || project.subtitle || '',
                        category: project.category || 'University',
                        status: project.status || 'Active',
                        dueDate: project.dueDate || 'Dec 30, 2026',
                        progress: project.progress ?? 0,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E6E8F0] px-2.5 py-1 text-xs font-semibold text-[#6E7180] hover:text-[#1E202C] hover:bg-[#F5F6FA] transition cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit Project</span>
                  </button>
                )}
              </div>
              <p className="text-sm text-[#6E7180]">
                {project.description || project.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="rounded-xl bg-[#FAFBFD] border border-[#E6E8F0] px-3.5 py-2.5">
                <span className="text-[#6E7180] block">Progress</span>
                <span className="text-sm font-extrabold text-[#1E202C]">
                  {project.progress}%
                </span>
              </div>
              <div className="rounded-xl bg-[#FAFBFD] border border-[#E6E8F0] px-3.5 py-2.5 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#5B4FE9]" />
                <div>
                  <span className="text-[#6E7180] block">Deadline</span>
                  <span className="font-bold text-[#1E202C]">{project.dueDate}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={openTeamModal}
                aria-haspopup="dialog"
                className="rounded-xl bg-[#FAFBFD] border border-[#E6E8F0] px-3.5 py-2.5 flex items-center gap-2 text-left hover:bg-white hover:border-[#5B4FE9] transition cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#5B4FE9]" />
                <div>
                  <span className="text-[#6E7180] block">Team</span>
                  <span className="font-bold text-[#1E202C]">
                    {teamMembers?.length ?? (project.members || []).length} Members
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Sub-navigation Tabs */}
          <div className="mt-6 pt-4 border-t border-[#F0F1F6] flex flex-wrap items-center gap-2">
            {subTabs.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#EEF0FF] text-[#5B4FE9]'
                      : 'text-[#6E7180] hover:bg-[#F5F6FA] hover:text-[#1E202C]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Content */}
        {activeTab === 'Board' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {columns.map((col) => {
              const colTasks = tasks.filter((t) => t.column === col.key);
              return (
                <div
                  key={col.key}
                  className="rounded-2xl bg-white p-4 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3.5 px-1">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-[#1E202C]">
                          {col.label}
                        </h2>
                        <span className="rounded-full bg-[#F5F6FA] px-2 py-0.5 text-[11px] font-bold text-[#6E7180]">
                          {colTasks.length}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {loadingTasks && (
                        <p className="rounded-xl bg-[#FAFBFD] p-3 text-xs text-[#85889A]">
                          Loading tasks...
                        </p>
                      )}
                      {colTasks.map((task) => (
                        <div
                          key={task.id}
                          className="rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs sm:text-sm font-bold text-[#1E202C]">
                              {task.title}
                            </p>
                            <span
                              className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                priorityStyles[task.priority] || priorityStyles.Medium
                              }`}
                            >
                              {task.priority}
                            </span>
                          </div>

                          <div className="flex items-center justify-end gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => openCommentsModal(task)}
                              aria-haspopup="dialog"
                              className="mr-auto inline-flex items-center gap-1 rounded-lg border border-[#E6E8F0] bg-white px-2 py-1 text-[10px] font-semibold text-[#6E7180] hover:border-[#5B4FE9] hover:text-[#5B4FE9] cursor-pointer"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Comments</span>
                            </button>
                            <button
                              type="button"
                              disabled={!canEdit || col.key === 'todo' || savingTaskId === task.id}
                              onClick={() => moveTask(task.id, 'prev')}
                              title="Move left"
                              className="rounded-lg border border-[#E6E8F0] bg-white p-1 text-[#6E7180] hover:text-[#1E202C] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={!canEdit || col.key === 'review' || savingTaskId === task.id}
                              onClick={() => moveTask(task.id, 'next')}
                              title="Move right"
                              className="rounded-lg border border-[#E6E8F0] bg-white p-1 text-[#6E7180] hover:text-[#1E202C] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {!loadingTasks && colTasks.length === 0 && (
                        <p className="rounded-xl bg-[#FAFBFD] p-3 text-xs text-[#85889A]">
                          No tasks in this column yet.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Add Task Form or Button */}
                  {canEdit && <div className="mt-4 pt-2">
                    {addingToColumn === col.key ? (
                      <form
                        onSubmit={handleAddTask}
                        className="rounded-xl border border-[#5B4FE9]/40 bg-[#FAFBFD] p-3 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#5B4FE9]">
                            New Task in {col.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAddingToColumn(null)}
                            className="text-[#6E7180] hover:text-[#1E202C] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          required
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder="Task title..."
                          className="w-full rounded-lg border border-[#E6E8F0] bg-white px-2.5 py-1.5 text-xs text-[#1E202C] focus:border-[#5B4FE9] focus:outline-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <select
                            value={newTaskPriority}
                            onChange={(e) => setNewTaskPriority(e.target.value)}
                            className="rounded-lg border border-[#E6E8F0] bg-white px-2 py-1 text-xs text-[#1E202C]"
                          >
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                          <button
                            type="submit"
                            disabled={creatingTask}
                            className="rounded-lg bg-[#5B4FE9] px-3 py-1 text-xs font-semibold text-white hover:bg-[#4A3ED6] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {creatingTask ? 'Adding...' : 'Add'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setAddingToColumn(col.key);
                          setNewTaskTitle('');
                        }}
                        className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#D5D9E6] py-2 text-xs font-semibold text-[#6E7180] hover:border-[#5B4FE9] hover:text-[#5B4FE9] transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Task</span>
                      </button>
                    )}
                  </div>}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-6 border border-[#E6E8F0]">
            <h2 className="text-base font-bold text-[#1E202C] mb-1">
              {activeTab} View
            </h2>
            <p className="text-xs text-[#6E7180]">
              {activeTab} details for {project.name} are ready for this sprint.
            </p>
          </div>
        )}
      </div>

      {isTeamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-team-title"
            className="w-full max-w-lg rounded-3xl bg-white p-6 border border-[#E6E8F0] shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 id="project-team-title" className="text-lg font-extrabold text-[#1E202C]">
                  Project Team
                </h2>
                <p className="mt-0.5 text-xs text-[#6E7180]">{project.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsTeamModalOpen(false)}
                aria-label="Close project team"
                className="rounded-lg p-1.5 text-[#6E7180] hover:bg-[#F5F6FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {teamError && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                {teamError}
              </p>
            )}

            <div className="max-h-64 space-y-2 overflow-y-auto">
              {isTeamLoading ? (
                <p role="status" className="py-6 text-center text-xs text-[#6E7180]">
                  Loading project members...
                </p>
              ) : teamMembers?.length ? (
                teamMembers.map((member) => {
                  const name = member.full_name || member.email || 'Workspace member';
                  const initials = name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join('');

                  return (
                    <div
                      key={member.user_id}
                      className="flex items-center gap-3 rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3 py-2.5"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[10px] font-bold text-[#5B4FE9]">
                        {initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#1E202C]">{name}</p>
                        <p className="truncate text-[10px] text-[#6E7180]">
                          {member.email}{member.role ? ` - ${member.role}` : ''}
                        </p>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => handleRemoveProjectMember(member)}
                          disabled={updatingMemberId !== null || isTeamLoading}
                          className="rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  );
                })
              ) : teamMembers ? (
                <p className="py-6 text-center text-xs text-[#6E7180]">
                  No members are assigned to this project yet.
                </p>
              ) : null}
            </div>

            {canEdit && (
              <form
                onSubmit={handleAssignProjectMember}
                className="mt-5 border-t border-[#F0F1F6] pt-4"
              >
                <label
                  htmlFor="project-team-member"
                  className="mb-1.5 block text-xs font-semibold text-[#1E202C]"
                >
                  Assign a team member
                </label>
                <div className="flex gap-2">
                  <select
                    id="project-team-member"
                    value={selectedMemberId}
                    onChange={(event) => setSelectedMemberId(event.target.value)}
                    disabled={isTeamLoading || !assignableMembers.length}
                    className="min-w-0 flex-1 rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3 py-2.5 text-xs text-[#1E202C] focus:border-[#5B4FE9] focus:outline-none disabled:opacity-60"
                  >
                    <option value="">
                      {assignableMembers.length
                        ? 'Select a workspace member'
                        : 'No members available to assign'}
                    </option>
                    {assignableMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.full_name || member.email} ({member.role})
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={
                      !selectedMemberId ||
                      isTeamLoading ||
                      updatingMemberId !== null
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#5B4FE9] px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-[#4A3ED6] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Assign
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {commentTask && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-comments-title"
            className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-3xl border border-[#E6E8F0] bg-white shadow-xl"
          >
            <div className="flex items-start justify-between border-b border-[#F0F1F6] px-6 py-5">
              <div className="min-w-0 pr-3">
                <h2
                  id="task-comments-title"
                  className="text-lg font-extrabold text-[#1E202C]"
                >
                  Comments
                </h2>
                <p className="mt-0.5 truncate text-xs text-[#6E7180]">
                  {commentTask.title}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCommentsModal}
                disabled={isCommentSubmitting || deletingCommentId !== null}
                aria-label="Close task comments"
                className="rounded-lg p-1.5 text-[#6E7180] hover:bg-[#F5F6FA] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {commentsError && (
              <p
                role="alert"
                className="mx-6 mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
              >
                {commentsError}
              </p>
            )}

            <div className="min-h-32 flex-1 space-y-2 overflow-y-auto px-6 py-4">
              {isCommentsLoading ? (
                <p role="status" className="py-8 text-center text-xs text-[#6E7180]">
                  Loading comments...
                </p>
              ) : comments.length ? (
                comments.map((comment) => {
                  const isOwnComment = comment.user_id === user?.id;
                  const authorProfile = Array.isArray(comment.profiles)
                    ? comment.profiles[0]
                    : comment.profiles;
                  const authorName =
                    (isOwnComment ? profile?.full_name : authorProfile?.full_name) ||
                    authorProfile?.email ||
                    (isOwnComment ? profile?.email : '') ||
                    'Workspace member';
                  const createdDate = comment.created_at
                    ? new Date(comment.created_at)
                    : null;
                  const createdText =
                    createdDate && !Number.isNaN(createdDate.getTime())
                      ? createdDate.toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })
                      : '';
                  const initials = authorName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0]?.toUpperCase())
                    .join('');

                  return (
                    <div
                      key={comment.id}
                      className="flex gap-3 rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3 py-3"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF0FF] text-[9px] font-bold text-[#5B4FE9]">
                        {initials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#1E202C]">
                              {authorName}
                            </p>
                            {createdText && (
                              <p className="mt-0.5 text-[10px] text-[#6E7180]">
                                {createdText}
                              </p>
                            )}
                          </div>
                          {isOwnComment && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTaskComment(comment.id)}
                              disabled={
                                deletingCommentId !== null || isCommentSubmitting
                              }
                              aria-label="Delete comment"
                              title="Delete comment"
                              className="shrink-0 rounded-lg p-1.5 text-[#6E7180] hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                            >
                              {deletingCommentId === comment.id ? (
                                <span className="block h-3.5 w-3.5 animate-pulse rounded-full bg-red-200" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                        <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed text-[#45485A]">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="py-8 text-center text-xs text-[#6E7180]">
                  No comments yet. Start the conversation.
                </p>
              )}
            </div>

            <form
              onSubmit={handleAddTaskComment}
              className="border-t border-[#F0F1F6] px-6 py-4"
            >
              <label
                htmlFor="task-comment-content"
                className="mb-1.5 block text-xs font-semibold text-[#1E202C]"
              >
                Add a comment
              </label>
              <textarea
                id="task-comment-content"
                rows={3}
                maxLength={5000}
                value={commentDraft}
                onChange={(event) => setCommentDraft(event.target.value)}
                placeholder="Write a comment..."
                disabled={isCommentSubmitting}
                className="w-full resize-none rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] placeholder:text-[#A0A3B1] focus:border-[#5B4FE9] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-[10px] text-[#6E7180]">
                  {commentDraft.length}/5000
                </span>
                <button
                  type="submit"
                  disabled={!commentDraft.trim() || isCommentSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B4FE9] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {isCommentSubmitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {editDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 border border-[#E6E8F0] shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#1E202C]">Edit Project</h2>
              <button
                type="button"
                onClick={() => setEditDraft(null)}
                className="rounded-lg p-1.5 text-[#6E7180] hover:bg-[#F5F6FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProjectEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={editDraft.name}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                    Category
                  </label>
                  <select
                    value={editDraft.category}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, category: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  >
                    <option value="University">University</option>
                    <option value="Remote Work">Remote Work</option>
                    <option value="Remote Job">Remote Job</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                    Status
                  </label>
                  <select
                    value={editDraft.status}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                    Progress (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editDraft.progress}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, progress: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                    Deadline
                  </label>
                  <input
                    type="text"
                    value={editDraft.dueDate}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, dueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editDraft.description}
                  onChange={(e) =>
                    setEditDraft({ ...editDraft, description: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditDraft(null)}
                  className="rounded-xl border border-[#E6E8F0] px-4 py-2 text-xs font-semibold text-[#6E7180] hover:bg-[#F5F6FA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="rounded-xl bg-[#5B4FE9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6] transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProject ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}