import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Plus,
  Search,
  UsersRound,
  X,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { requireSupabase } from '../lib/supabase';

const roleOptions = ['Admin', 'Project Manager', 'Member', 'Client/Viewer'];
const avatarTones = [
  'bg-[#E8E5FF] text-[#5B4FE9]',
  'bg-[#DFF4EA] text-[#16835A]',
  'bg-[#FFE9DE] text-[#C45A2A]',
  'bg-[#FCE8F3] text-[#C04483]',
];

const roleStyles = {
  Admin: 'bg-[#F0EEFF] text-[#5B4FE9]',
  'Project Manager': 'bg-[#EAF3FF] text-[#3674CB]',
  Member: 'bg-[#F5F6FA] text-[#626575]',
  'Client/Viewer': 'bg-[#FFF5E7] text-[#B7791F]',
};

const statusStyles = {
  Active: 'bg-[#E6F7ED] text-[#16835A]',
  Pending: 'bg-[#FFF5E7] text-[#B7791F]',
};

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState(null);

  useEffect(() => {
    let active = true;

    const loadUsers = async () => {
      try {
        const { data, error } = await requireSupabase()
          .from('profiles')
          .select('id, email, full_name, role, email_confirmed_at, created_at')
          .order('created_at', { ascending: true });
        if (error) throw error;
        if (!active) return;

        setUsers(
          (data ?? []).map((profile, index) => {
            const name = profile.full_name || profile.email;
            const initials = name
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0].toUpperCase())
              .join('');
            return {
              ...profile,
              name,
              initials,
              status: profile.email_confirmed_at ? 'Active' : 'Pending',
              tone: avatarTones[index % avatarTones.length],
            };
          })
        );
      } catch (error) {
        if (active) setLoadError(error.message || 'Unable to load workspace users.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadUsers();
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) =>
      `${user.name} ${user.email} ${user.role} ${user.status}`.toLowerCase().includes(query)
    );
  }, [search, users]);

  const updateUserRole = async (userId, role) => {
    setLoadError('');
    setUpdatingUserId(userId);
    try {
      const { data, error } = await requireSupabase()
        .from('profiles')
        .update({ role })
        .eq('id', userId)
        .select('role')
        .single();
      if (error) throw error;
      setUsers((current) =>
        current.map((user) => (user.id === userId ? { ...user, role: data.role } : user))
      );
      setNotice('Workspace role updated.');
    } catch (error) {
      setLoadError(error.message || 'Unable to update this user role.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <AppShell pageTitle="Admin Panel">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#85889A]">
              Workspace / Administration
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E202C]">Admin Panel</h1>
            <p className="mt-1 text-sm text-[#6E7180]">
              Manage workspace users, access roles, and account status.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotice('');
              setAddUserOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#5B4FE9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4A3ED6] sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Add User
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#E6F7ED] px-4 py-3 text-xs font-semibold text-[#15803D]"
          >
            <Check className="h-4 w-4" />
            {notice}
            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Dismiss confirmation"
              className="ml-auto rounded p-1 hover:bg-[#D5F2DF]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        {loadError && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {loadError}
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-[#E6E8F0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex flex-col gap-3 border-b border-[#F0F1F6] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF0FF] text-[#5B4FE9]">
                <UsersRound className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#292B3A]">User Management</h2>
                <p className="text-[10px] text-[#85889A]">{users.length} workspace users</p>
              </div>
            </div>
            <label className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9699A8]" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users..."
                className="w-full rounded-lg border border-[#E6E8F0] bg-[#FAFAFC] py-2 pl-9 pr-3 text-xs outline-none transition focus:border-[#5B4FE9] focus:bg-white"
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="bg-[#FCFCFE] text-[9px] font-bold uppercase tracking-[0.08em] text-[#9295A3]">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F6]">
                {loading && (
                  <tr>
                    <td colSpan="5" className="px-5 py-10 text-center text-xs text-[#85889A]">
                      Loading workspace users...
                    </td>
                  </tr>
                )}
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="text-xs transition hover:bg-[#FCFCFE]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${user.tone}`}>
                          {user.initials}
                        </span>
                        <span className="whitespace-nowrap font-semibold text-[#292B3A]">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#6E7180]">{user.email}</td>
                    <td className="px-5 py-3.5">
                      <label className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-semibold ${roleStyles[user.role] || roleStyles.Member}`}>
                        <span className="sr-only">Role for {user.name}</span>
                        <select
                          aria-label={`Role for ${user.name}`}
                          value={user.role}
                          onChange={(event) => updateUserRole(user.id, event.target.value)}
                          disabled={updatingUserId === user.id}
                          className="max-w-36 cursor-pointer appearance-none bg-transparent outline-none"
                        >
                          {roleOptions.map((role) => <option key={role} value={role}>{role}</option>)}
                        </select>
                        <ChevronDown className="h-3 w-3" />
                      </label>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold ${statusStyles[user.status]}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${user.status === 'Active' ? 'bg-[#22A06B]' : 'bg-[#E9A23B]'}`} />
                        {user.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[10px] text-[#85889A]">
                        {new Date(user.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </td>
                  </tr>
                ))}
                {!loading && !loadError && filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-5 py-12 text-center">
                      <Search className="mx-auto mb-2 h-5 w-5 text-[#B0B2BE]" />
                      <p className="text-xs font-semibold text-[#626575]">
                        {search ? 'No users found' : 'No workspace users yet'}
                      </p>
                      {search && (
                        <p className="mt-1 text-[10px] text-[#9295A3]">Try another name, email, or role.</p>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#F0F1F6] bg-[#FCFCFE] px-5 py-3">
            <p className="text-[10px] text-[#85889A]">
              Showing {filteredUsers.length} of {users.length} users
            </p>
          </div>
        </section>
      </div>

      {addUserOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#161625]/35 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAddUserOpen(false);
          }}
        >
          <section className="w-full max-w-md rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1E202C]">Add a workspace user</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#85889A]">
                  Users sign up through Supabase Auth and receive the Member role by default.
                  To send an email invitation, use Authentication → Users in your Supabase project.
                  Their profile will appear here after signup.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddUserOpen(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-[#85889A] hover:bg-[#F5F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-[#F0F1F6] pt-4">
              <button
                type="button"
                onClick={() => setAddUserOpen(false)}
                className="rounded-lg border border-[#E6E8F0] px-3.5 py-2 text-xs font-semibold text-[#6E7180] hover:bg-[#F8F8FC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B4FE9] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6]"
              >
                <Plus className="h-3.5 w-3.5" />
                Got it
              </button>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
