import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function LoadingWorkspace() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F6FA] px-4">
      <p className="text-sm font-semibold text-[#6E7180]">Loading your workspace...</p>
    </div>
  );
}

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { configured, session, profile, loading, profileError } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingWorkspace />;
  if (!configured || !session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (profileError) {
    const profilesUnavailable = /public\.profiles|schema cache|profile is missing/i.test(profileError);

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6FA] p-4">
        <div className="max-w-lg rounded-2xl border border-[#E6E8F0] bg-white p-6 shadow-sm">
          <h1 className="text-lg font-bold text-[#1E202C]">
            {profilesUnavailable ? 'Finish Supabase database setup' : 'Workspace profile unavailable'}
          </h1>
          <p role="alert" className="mt-2 text-sm leading-relaxed text-[#6E7180]">
            {profilesUnavailable
              ? 'Supabase cannot find public.profiles. Apply the profile migration in the Supabase SQL Editor. If the table already exists, run NOTIFY pgrst, \'reload schema\'; there, then refresh this page.'
              : profileError}
          </p>
        </div>
      </div>
    );
  }

  if (!profile) return <LoadingWorkspace />;
  if (adminOnly && profile.role !== 'Admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
