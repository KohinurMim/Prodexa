import React, { useState } from 'react';
import { ShieldCheck, Mail, User, Briefcase, CheckCircle2 } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import {
  USER_ROLES,
  getCurrentUser,
  updateCurrentUser,
} from '../services/prodexaApi';

export default function Profile() {
  const initial = getCurrentUser();
  const [formData, setFormData] = useState({
    name: initial.name,
    email: initial.email,
    role: initial.role,
    workspaceName: initial.workspaceName,
    bio: initial.bio,
  });
  const [savedBanner, setSavedBanner] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (savedBanner) setSavedBanner(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    updateCurrentUser({
      name: formData.name.trim(),
      email: formData.email.trim(),
      role: formData.role,
      workspaceName: formData.workspaceName.trim() || 'Prodexa Workspace',
      bio: formData.bio.trim(),
    });
    setSavedBanner(true);
  };

  const initials = (formData.name || 'RK')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <AppShell pageTitle="Profile & Role">
      <div className="max-w-4xl space-y-6">
        {/* Top Profile Summary Card */}
        <div className="rounded-2xl bg-white p-5 sm:p-6 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-[#EEF0FF] text-[#5B4FE9] font-extrabold text-lg flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E202C]">
                {formData.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#6E7180]">{formData.email}</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-[#EEF0FF] px-3.5 py-1.5 text-xs font-bold text-[#5B4FE9]">
            <ShieldCheck className="w-4 h-4" />
            <span>{formData.role}</span>
          </div>
        </div>

        {/* Success Message */}
        {savedBanner && (
          <div className="rounded-xl bg-[#E6F7ED] border border-[#BBF7D0] px-4 py-3 flex items-center gap-2.5 text-xs font-semibold text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Profile and role preferences saved successfully.</span>
          </div>
        )}

        {/* Edit Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-5 sm:p-6 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-5"
        >
          <div>
            <h2 className="text-base font-bold text-[#1E202C]">Account & Role Details</h2>
            <p className="text-xs text-[#6E7180] mt-0.5">
              Update your display info and test role-based access across Prodexa.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] pl-10 pr-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] pl-10 pr-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1.5">
                User Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
              >
                {USER_ROLES.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {roleOption}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1.5">
                Active Workspace
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  name="workspaceName"
                  value={formData.workspaceName}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] pl-10 pr-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E202C] mb-1.5">
              Bio / Responsibility Note
            </label>
            <textarea
              name="bio"
              rows={3}
              value={formData.bio}
              onChange={handleChange}
              className="w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E202C] focus:border-[#5B4FE9] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-xl bg-[#5B4FE9] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4A3ED6] transition cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}