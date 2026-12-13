import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Profile from './pages/Profile';
import AppShell from './layouts/AppShell';

function PlaceholderView({ title }) {
  return (
    <AppShell pageTitle={title}>
      <div className="rounded-2xl bg-white p-6 border border-[#E6E8F0]">
        <h1 className="text-xl font-bold text-[#1E202C] mb-1">{title}</h1>
        <p className="text-sm text-[#6E7180]">
          App shell and routing are ready. Next step: build {title} UI.
        </p>
      </div>
    </AppShell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:projectId" element={<ProjectDetails />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}