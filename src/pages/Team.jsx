import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  UsersRound,
  X,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';

const initialMembers = [
  {
    id: 'member-1',
    name: 'Kohinur Akter Min',
    email: 'kohinur@prodexa.app',
    role: 'Project Manager',
    status: 'Active',
    initials: 'KM',
    tone: 'bg-[#E8E5FF] text-[#5B4FE9]',
  },
  {
    id: 'member-2',
    name: 'Rubaiya Khan',
    email: 'rubaiya@prodexa.app',
    role: 'Designer',
    status: 'Active',
    initials: 'RK',
    tone: 'bg-[#FFE9DE] text-[#C45A2A]',
  },
  {
    id: 'member-3',
    name: 'Devika Rukhan',
    email: 'devika@prodexa.app',
    role: 'Developer',
    status: 'Active',
    initials: 'DR',
    tone: 'bg-[#DFF4EA] text-[#16835A]',
  },
  {
    id: 'member-4',
    name: 'Sumaiya Shobno',
    email: 'sumaiya@prodexa.app',
    role: 'Developer',
    status: 'Active',
    initials: 'SS',
    tone: 'bg-[#E4F0FF] text-[#3674CB]',
  },
  {
    id: 'member-5',
    name: 'Maria Nursat',
    email: 'maria@prodexa.app',
    role: 'Designer',
    status: 'Active',
    initials: 'MN',
    tone: 'bg-[#FCE8F3] text-[#C04483]',
  },
];

const roleOptions = ['Project Manager', 'Designer', 'Developer', 'Client/Viewer'];

export default function Team() {
  const [members, setMembers] = useState(initialMembers);
  const [search, setSearch] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState({ name: '', email: '', role: 'Developer' });
  const [notice, setNotice] = useState('');

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return members;
    return members.filter((member) =>
      `${member.name} ${member.email} ${member.role} ${member.status}`
        .toLowerCase()
        .includes(query)
    );
  }, [members, search]);

  const updateInvite = (event) => {
    const { name, value } = event.target;
    setInvite((current) => ({ ...current, [name]: value }));
  };

  const inviteMember = (event) => {
    event.preventDefault();
    const cleanName = invite.name.trim();
    const cleanEmail = invite.email.trim();
    if (!cleanName || !cleanEmail) return;

    const initials = cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
    setMembers((current) => [
      ...current,
      {
        id: `member-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        role: invite.role,
        status: 'Invited',
        initials,
        tone: 'bg-[#F0EEFF] text-[#5B4FE9]',
      },
    ]);
    setNotice(`Invitation prepared for ${cleanEmail}.`);
    setInvite({ name: '', email: '', role: 'Developer' });
    setInviteOpen(false);
  };

  return (
    <AppShell pageTitle="Team">
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#85889A]">
              Workspace / Collaboration
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E202C]">
              Team Members
            </h1>
            <p className="mt-1 text-sm text-[#6E7180]">
              Manage your workspace members, roles, and invitations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNotice('');
              setInviteOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#5B4FE9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4A3ED6] sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Invite Member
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
              aria-label="Dismiss invitation message"
              className="ml-auto rounded p-1 hover:bg-[#D5F2DF]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-[#E6E8F0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex flex-col gap-3 border-b border-[#F0F1F6] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF0FF] text-[#5B4FE9]">
                <UsersRound className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#292B3A]">Workspace Team</h2>
                <p className="text-[10px] text-[#85889A]">
                  {members.length} members
                </p>
              </div>
            </div>
            <label className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9699A8]" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search members..."
                className="w-full rounded-lg border border-[#E6E8F0] bg-[#FAFAFC] py-2 pl-9 pr-3 text-xs outline-none transition focus:border-[#5B4FE9] focus:bg-white"
              />
            </label>
          </div>

          <div className="hidden grid-cols-[minmax(220px,1.7fr)_minmax(120px,1fr)_minmax(100px,.8fr)_36px] gap-3 bg-[#FCFCFE] px-5 py-3 text-[9px] font-bold uppercase tracking-[0.08em] text-[#9295A3] sm:grid">
            <span>Member</span>
            <span>Role</span>
            <span>Status</span>
            <span />
          </div>

          <div className="divide-y divide-[#F0F1F6]">
            {filteredMembers.map((member) => (
              <article
                key={member.id}
                className="grid gap-3 px-4 py-3.5 transition hover:bg-[#FCFCFE] sm:grid-cols-[minmax(220px,1.7fr)_minmax(120px,1fr)_minmax(100px,.8fr)_36px] sm:items-center sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${member.tone}`}
                  >
                    {member.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#292B3A]">
                      {member.name}
                    </p>
                    <p className="truncate text-[10px] text-[#85889A]">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:block">
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-[#A0A2AF] sm:hidden">
                    Role
                  </span>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold text-[#626575] hover:bg-[#F5F6FA]"
                    aria-label={`Role for ${member.name}`}
                  >
                    {member.role}
                    <ChevronDown className="h-3 w-3 text-[#A0A2AF]" />
                  </button>
                </div>
                <div className="flex items-center justify-between sm:block">
                  <span className="text-[9px] font-semibold uppercase tracking-wide text-[#A0A2AF] sm:hidden">
                    Status
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                      member.status === 'Active'
                        ? 'bg-[#E6F7ED] text-[#16835A]'
                        : 'bg-[#FFF5E7] text-[#B7791F]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        member.status === 'Active' ? 'bg-[#22A06B]' : 'bg-[#E9A23B]'
                      }`}
                    />
                    {member.status}
                  </span>
                </div>
                <div className="hidden justify-end sm:flex">
                  <button
                    type="button"
                    aria-label={`More options for ${member.name}`}
                    className="rounded-lg p-1.5 text-[#9295A3] hover:bg-[#F0F1F6] hover:text-[#5B4FE9]"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}

            {filteredMembers.length === 0 && (
              <div className="px-5 py-12 text-center">
                <Search className="mx-auto mb-2 h-5 w-5 text-[#B0B2BE]" />
                <p className="text-xs font-semibold text-[#626575]">No team members found</p>
                <p className="mt-1 text-[10px] text-[#9295A3]">
                  Try another name, email, or role.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 border-t border-[#F0F1F6] bg-[#FCFCFE] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-[10px] text-[#85889A]">
              Showing {filteredMembers.length} of {members.length} members
            </p>
            <button
              type="button"
              onClick={() => {
                setNotice('');
                setInviteOpen(true);
              }}
              className="inline-flex items-center gap-1.5 self-start text-[10px] font-semibold text-[#5B4FE9] hover:text-[#4034C5]"
            >
              <Mail className="h-3.5 w-3.5" />
              Invite someone to your workspace
            </button>
          </div>
        </section>
      </div>

      {inviteOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#161625]/35 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setInviteOpen(false);
          }}
        >
          <form
            onSubmit={inviteMember}
            className="w-full max-w-md rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-xl sm:p-6"
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1E202C]">Invite a team member</h2>
                <p className="mt-1 text-xs text-[#85889A]">
                  Add a teammate to your Prodexa workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                aria-label="Close invite dialog"
                className="rounded-lg p-1.5 text-[#85889A] hover:bg-[#F5F6FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3.5">
              <label className="block text-xs font-semibold text-[#323444]">
                Full Name
                <input
                  autoFocus
                  name="name"
                  value={invite.name}
                  onChange={updateInvite}
                  required
                  placeholder="Enter their name"
                  className="mt-1.5 w-full rounded-lg border border-[#E6E8F0] px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5B4FE9]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#323444]">
                Email Address
                <input
                  type="email"
                  name="email"
                  value={invite.email}
                  onChange={updateInvite}
                  required
                  placeholder="name@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#E6E8F0] px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5B4FE9]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#323444]">
                Workspace Role
                <select
                  name="role"
                  value={invite.role}
                  onChange={updateInvite}
                  className="mt-1.5 w-full rounded-lg border border-[#E6E8F0] bg-white px-3 py-2.5 text-xs font-normal outline-none focus:border-[#5B4FE9]"
                >
                  {roleOptions.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-[#F0F1F6] pt-4">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="rounded-lg border border-[#E6E8F0] px-3.5 py-2 text-xs font-semibold text-[#6E7180] hover:bg-[#F8F8FC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#5B4FE9] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6]"
              >
                <Mail className="h-3.5 w-3.5" />
                Send Invite
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
