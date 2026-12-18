import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban, X, ArrowRight, Search, Pencil, Trash2 } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { useAuth } from '../contexts/AuthContext';
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  canEditWorkspace,
} from '../services/prodexaApi';

const filterTabs = ['All', 'University', 'Remote Work', 'Remote Job'];

export default function Projects() {
  const { profile } = useAuth();
  const canEdit = canEditWorkspace(profile?.role);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [operationError, setOperationError] = useState('');
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Create Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    subtitle: 'University Project',
    category: 'University',
    progress: 20,
    dueDate: 'Dec 30, 2026',
    status: 'Active',
  });

  // Edit Modal state
  const [editingProject, setEditingProject] = useState(null);

  useEffect(() => {
    let active = true;
    getProjects()
      .then((data) => {
        if (active) setProjects(data);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Unable to load projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProjects = projects.filter((proj) => {
    const matchesTab = activeTab === 'All' || proj.category === activeTab;
    if (!matchesTab) return false;
    if (!normalizedQuery) return true;

    const searchableText = [
      proj.name,
      proj.subtitle,
      proj.description,
      proj.category,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;
    setSaving(true);
    setOperationError('');
    try {
      const created = await createProject({
        name: newProject.name.trim(),
        subtitle: newProject.subtitle.trim() || 'Team Project',
        description: newProject.subtitle.trim() || 'Workspace project managed in Prodexa.',
        category: newProject.category,
        progress: Math.min(100, Math.max(0, Number(newProject.progress) || 0)),
        barColor: '#5B4FE9',
        badgeBg: '#EEF0FF',
        badgeText: '#5B4FE9',
        members: [],
        dueDate: newProject.dueDate.trim() || 'Dec 30, 2026',
        status: newProject.status || 'Active',
      });
      setProjects((current) => [created, ...current]);
      setNewProject({
        name: '',
        subtitle: 'University Project',
        category: 'University',
        progress: 20,
        dueDate: 'Dec 30, 2026',
        status: 'Active',
      });
      setIsCreateOpen(false);
    } catch (error) {
      setOperationError(error.message || 'Unable to create project.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEdit = (project) => {
    setEditingProject({
      ...project,
      progress: Number(project.progress) || 0,
      dueDate: project.dueDate || 'Dec 30, 2026',
      status: project.status || 'Active',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProject || !editingProject.name.trim()) return;
    setSaving(true);
    setOperationError('');
    try {
      const cleanProgress = Math.min(100, Math.max(0, Number(editingProject.progress) || 0));
      const updated = await updateProject(editingProject.id, {
        ...editingProject,
        name: editingProject.name.trim(),
        subtitle: editingProject.subtitle?.trim() || 'Team Project',
        description: editingProject.description || editingProject.subtitle || '',
        dueDate: editingProject.dueDate.trim() || 'Dec 30, 2026',
        progress: cleanProgress,
      });
      setProjects((current) =>
        current.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditingProject(null);
    } catch (error) {
      setOperationError(error.message || 'Unable to update project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (project) => {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return;
    setSaving(true);
    setOperationError('');
    try {
      await deleteProject(project.id);
      setProjects((current) => current.filter((item) => item.id !== project.id));
      setEditingProject(null);
    } catch (error) {
      setOperationError(error.message || 'Unable to delete project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell pageTitle="Projects">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E202C]">
              All Projects
            </h1>
            <p className="text-sm text-[#6E7180] mt-0.5">
              Track progress across your university, client, and research workspaces.
            </p>
          </div>

          {canEdit ? (
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B4FE9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4A3ED6] transition shadow-sm cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>New Project</span>
            </button>
          ) : (
            <span className="rounded-xl bg-[#F5F6FA] border border-[#E6E8F0] px-3.5 py-2 text-xs font-semibold text-[#6E7180] self-start sm:self-auto">
              Read-only ({profile?.role || 'Viewer'})
            </span>
          )}
        </div>

        {operationError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {operationError}
          </div>
        )}
        {loadError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {loadError}
          </div>
        )}

        {/* Filter Tabs & Search */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {filterTabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#5B4FE9] text-white shadow-xs'
                      : 'bg-white text-[#6E7180] border border-[#E6E8F0] hover:bg-[#F5F6FA] hover:text-[#1E202C]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter projects..."
              className="w-full rounded-xl bg-white border border-[#E6E8F0] pl-10 pr-8 py-2 text-xs text-[#1E202C] placeholder-[#6E7180] focus:border-[#5B4FE9] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                title="Clear search"
                className="text-[#6E7180] hover:text-[#1E202C] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Projects List */}
        <div className="space-y-3.5">
          {loading ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-[#E6E8F0]">
              <p className="text-sm font-semibold text-[#6E7180]">Loading projects...</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-[#E6E8F0]">
              <p className="text-sm font-semibold text-[#1E202C]">No projects found</p>
              <p className="text-xs text-[#6E7180] mt-1">
                Try switching the filter tab, clearing search, or creating a new project.
              </p>
            </div>
          ) : (
            filteredProjects.map((project) => (
              <div
                key={project.id}
                className="rounded-2xl bg-white p-4 sm:p-5 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:border-[#5B4FE9]/35 transition flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
              >
                {/* Left Info */}
                <div className="flex items-center gap-4 min-w-0 lg:w-1/3">
                  <div
                    className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 font-bold"
                    style={{
                      backgroundColor: project.badgeBg || '#EEF0FF',
                      color: project.badgeText || '#5B4FE9',
                    }}
                  >
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/projects/${project.id}`}
                        className="text-base font-bold text-[#1E202C] hover:text-[#5B4FE9] transition truncate"
                      >
                        {project.name}
                      </Link>
                      {project.status && project.status !== 'Active' && (
                        <span className="rounded-full bg-[#F5F6FA] px-2 py-0.5 text-[10px] font-bold text-[#6E7180]">
                          {project.status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E7180] mt-0.5 truncate">
                      {project.subtitle} • Due {project.dueDate || 'Dec 30, 2026'}
                    </p>
                  </div>
                </div>

                {/* Middle Progress Bar */}
                <div className="flex items-center gap-3 lg:w-1/4">
                  <div className="h-2.5 flex-1 rounded-full bg-[#EEF0FF] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${project.progress}%`,
                        backgroundColor: project.barColor || '#5B4FE9',
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-[#1E202C] w-10 text-right">
                    {project.progress}%
                  </span>
                </div>

                {/* Right Avatars, Actions & Open */}
                <div className="flex items-center justify-between lg:justify-end gap-3 lg:w-1/3">
                  <div className="flex -space-x-2">
                    {(project.members || ['RK', 'KM']).map((initials, index) => (
                      <div
                        key={index}
                        className="h-8 w-8 rounded-full bg-[#EEF0FF] text-[#5B4FE9] border-2 border-white text-[11px] font-bold flex items-center justify-center"
                      >
                        {initials}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(project)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#E6E8F0] px-3 py-1.5 text-xs font-semibold text-[#6E7180] hover:text-[#1E202C] hover:bg-[#F5F6FA] transition cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project)}
                        disabled={saving}
                        aria-label={`Delete ${project.name}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}

                    <Link
                      to={`/projects/${project.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#E6E8F0] px-3 py-1.5 text-xs font-semibold text-[#1E202C] hover:bg-[#F5F6FA] transition"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create New Project Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 border border-[#E6E8F0] shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#1E202C]">Create New Project</h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-lg p-1.5 text-[#6E7180] hover:bg-[#F5F6FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={newProject.name}
                  onChange={(e) =>
                    setNewProject({ ...newProject, name: e.target.value })
                  }
                  placeholder="e.g., Smart Campus App"
                  className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                    Category
                  </label>
                  <select
                    value={newProject.category}
                    onChange={(e) =>
                      setNewProject({ ...newProject, category: e.target.value })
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
                    Initial Progress (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newProject.progress}
                    onChange={(e) =>
                      setNewProject({ ...newProject, progress: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                    Deadline
                  </label>
                  <input
                    type="text"
                    value={newProject.dueDate}
                    onChange={(e) =>
                      setNewProject({ ...newProject, dueDate: e.target.value })
                    }
                    placeholder="Dec 30, 2026"
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                    Project Type Label
                  </label>
                  <input
                    type="text"
                    value={newProject.subtitle}
                    onChange={(e) =>
                      setNewProject({ ...newProject, subtitle: e.target.value })
                    }
                    placeholder="University Project"
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-xl border border-[#E6E8F0] px-4 py-2 text-xs font-semibold text-[#6E7180] hover:bg-[#F5F6FA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#5B4FE9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6] transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 border border-[#E6E8F0] shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#1E202C]">Edit Project</h2>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-lg p-1.5 text-[#6E7180] hover:bg-[#F5F6FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                  Project Name
                </label>
                <input
                  type="text"
                  required
                  value={editingProject.name}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, name: e.target.value })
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
                    value={editingProject.category}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, category: e.target.value })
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
                    value={editingProject.status || 'Active'}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, status: e.target.value })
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
                    value={editingProject.progress}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, progress: e.target.value })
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
                    value={editingProject.dueDate || ''}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, dueDate: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="rounded-xl border border-[#E6E8F0] px-4 py-2 text-xs font-semibold text-[#6E7180] hover:bg-[#F5F6FA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#5B4FE9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6] transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}