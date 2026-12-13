import { initialProjects } from '../data/mockData';

const USER_STORAGE_KEY = 'prodexa_current_user_v1';
const PROJECTS_STORAGE_KEY = 'prodexa_projects_v1';

export const USER_ROLES = [
  'Admin',
  'Project Manager',
  'Member',
  'Client/Viewer',
];

const defaultUser = {
  name: 'Rubaiya Khatun',
  email: 'rubaiya@prodexa.app',
  role: 'Project Manager',
  workspaceName: 'Prodexa Main Workspace',
  bio: 'Frontend development & UI/UX lead for Prodexa MVP.',
};

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(defaultUser));
      return defaultUser;
    }
    return { ...defaultUser, ...JSON.parse(raw) };
  } catch {
    return defaultUser;
  }
}

export function updateCurrentUser(updates) {
  const current = getCurrentUser();
  const updated = { ...current, ...updates };
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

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