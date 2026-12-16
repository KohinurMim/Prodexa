import { initialProjects } from '../data/mockData';

const PROJECTS_STORAGE_KEY = 'prodexa_projects_v1';

export function getStoredProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(initialProjects));
      return initialProjects;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialProjects;
  } catch {
    return initialProjects;
  }
}

export function saveStoredProjects(projects) {
  localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  return projects;
}

export function canEditWorkspace(role) {
  return role === 'Admin' || role === 'Project Manager' || role === 'Member';
}