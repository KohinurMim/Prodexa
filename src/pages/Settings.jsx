import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  KeyRound,
  Link2,
  LockKeyhole,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { useAuth } from '../contexts/AuthContext';

const settingSections = [
  { name: 'Account', icon: UserRound },
  { name: 'Notifications', icon: Bell },
  { name: 'Privacy & Security', icon: ShieldCheck },
  { name: 'Appearance', icon: Palette },
  { name: 'Billing', icon: SlidersHorizontal },
  { name: 'Integrations', icon: Link2 },
];

function PreferenceToggle({ label, description, defaultChecked = false }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#F0F1F6] py-4 last:border-b-0">
      <div>
        <p className="text-sm font-semibold text-[#292B3A]">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#85889A]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => setChecked((value) => !value)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${
          checked ? 'bg-[#5B4FE9]' : 'bg-[#D5D7E0]'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const { profile, updateProfile, requestPasswordReset } = useAuth();
  const [activeSection, setActiveSection] = useState('Account');
  const [name, setName] = useState(profile.full_name);
  const [email] = useState(profile.email);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordResetMessage, setPasswordResetMessage] = useState('');
  const [photo, setPhoto] = useState('');

  const initials = (name || 'RK')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const saveAccount = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setSaved(false);
    setSaveError('');
    try {
      await updateProfile({ full_name: name.trim() });
      setSaved(true);
    } catch (error) {
      setSaveError(error.message || 'Unable to save account settings.');
    }
  };

  const sendPasswordReset = async () => {
    setPasswordResetMessage('');
    try {
      await requestPasswordReset(email);
      setPasswordResetMessage('If this email belongs to an account, a password reset link will be sent.');
    } catch (error) {
      setPasswordResetMessage(error.message || 'Unable to request a password reset.');
    }
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <AppShell pageTitle="Settings">
      <div className="mx-auto max-w-5xl space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1E202C]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#6E7180]">
            Manage your account preferences and workspace settings.
          </p>
        </div>

        <div className="grid items-start gap-5 md:grid-cols-[210px_minmax(0,1fr)]">
          <nav
            aria-label="Settings sections"
            className="rounded-2xl border border-[#E6E8F0] bg-white p-2"
          >
            {settingSections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.name;
              return (
                <button
                  type="button"
                  key={section.name}
                  onClick={() => {
                    setActiveSection(section.name);
                    setSaved(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#EEF0FF] text-[#5B4FE9]'
                      : 'text-[#6E7180] hover:bg-[#F5F6FA] hover:text-[#1E202C]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {section.name}
                </button>
              );
            })}
          </nav>

          <div className="min-w-0 space-y-4">
            {activeSection === 'Account' && (
              <>
                {saved && (
                  <div
                    role="status"
                    className="flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#E6F7ED] px-4 py-3 text-xs font-semibold text-[#15803D]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Account settings saved.
                  </div>
                )}
                {saveError && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                    {saveError}
                  </div>
                )}
                <form
                  onSubmit={saveAccount}
                  className="rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6"
                >
                  <div className="mb-5">
                    <h2 className="text-base font-bold text-[#1E202C]">Account Settings</h2>
                    <p className="mt-1 text-xs text-[#85889A]">
                      Update your profile information and account details.
                    </p>
                  </div>

                  <div className="mb-5 flex items-center gap-4 rounded-xl bg-[#FAFBFD] p-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EEF0FF] text-sm font-bold text-[#5B4FE9]">
                      {photo ? (
                        <img src={photo} alt="Profile" className="h-full w-full object-cover" />
                      ) : (
                        initials
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#292B3A]">Profile photo</p>
                      <p className="mt-0.5 text-[10px] text-[#85889A]">
                        JPG or PNG. Choose a clear headshot.
                      </p>
                    </div>
                    <label className="cursor-pointer rounded-lg border border-[#E6E8F0] bg-white px-3 py-2 text-[10px] font-semibold text-[#5B4FE9] transition hover:bg-[#F7F6FF]">
                      Change Photo
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePhotoChange}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-[#323444]">
                      Full Name
                      <input
                        type="text"
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value);
                          setSaved(false);
                        }}
                        required
                        className="mt-1.5 w-full rounded-lg border border-[#E6E8F0] bg-[#FAFBFD] px-3 py-2.5 text-xs font-normal text-[#1E202C] outline-none transition focus:border-[#5B4FE9] focus:bg-white"
                      />
                    </label>
                    <label className="block text-xs font-semibold text-[#323444]">
                      Email Address (managed by Supabase Auth)
                      <input
                        type="email"
                        value={email}
                        readOnly
                        className="mt-1.5 w-full rounded-lg border border-[#E6E8F0] bg-[#F5F6FA] px-3 py-2.5 text-xs font-normal text-[#6E7180] outline-none"
                      />
                    </label>
                  </div>

                  <div className="mt-5 flex justify-end border-t border-[#F0F1F6] pt-4">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#5B4FE9] px-4 py-2.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#4A3ED6]"
                    >
                      Update Profile
                    </button>
                  </div>
                </form>

                <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div className="rounded-lg bg-[#F5F6FA] p-2 text-[#6E7180]">
                        <KeyRound className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[#1E202C]">Change Password</h2>
                        <p className="mt-1 text-xs text-[#85889A]">
                          Keep your account secure with a strong password.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm((value) => !value)}
                      className="self-start rounded-lg border border-[#E6E8F0] px-3 py-2 text-[10px] font-semibold text-[#5B4FE9] hover:bg-[#F7F6FF] sm:self-auto"
                    >
                      {showPasswordForm ? 'Cancel' : 'Change Password'}
                    </button>
                  </div>
                  {showPasswordForm && (
                    <div className="mt-4 rounded-xl border border-[#F0F1F6] bg-[#FAFBFD] p-3">
                      <LockKeyhole className="mb-2 h-4 w-4 text-[#5B4FE9]" />
                      <p className="text-xs text-[#6E7180]">
                        We&apos;ll email you a secure link to choose a new password.
                      </p>
                      {passwordResetMessage && (
                        <p role="status" className="mt-2 text-xs text-[#5B4FE9]">{passwordResetMessage}</p>
                      )}
                      <button
                        type="button"
                        onClick={sendPasswordReset}
                        className="mt-3 rounded-lg bg-[#5B4FE9] px-3 py-2 text-[10px] font-semibold text-white hover:bg-[#4A3ED6]"
                      >
                        Send password reset link
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}

            {activeSection === 'Notifications' && (
              <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold text-[#1E202C]">Notifications</h2>
                <p className="mt-1 text-xs text-[#85889A]">
                  Choose which updates you want to receive.
                </p>
                <div className="mt-3">
                  <PreferenceToggle
                    label="Task updates"
                    description="Get notified when tasks are assigned or updated."
                    defaultChecked
                  />
                  <PreferenceToggle
                    label="Project activity"
                    description="Receive updates about changes in your projects."
                    defaultChecked
                  />
                  <PreferenceToggle
                    label="Email summaries"
                    description="Receive a weekly summary of workspace activity."
                  />
                </div>
              </section>
            )}

            {activeSection === 'Privacy & Security' && (
              <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold text-[#1E202C]">Privacy & Security</h2>
                <p className="mt-1 text-xs text-[#85889A]">
                  Review security and privacy preferences for your account.
                </p>
                <div className="mt-3">
                  <PreferenceToggle
                    label="Two-factor authentication"
                    description="Add an extra verification step when signing in."
                  />
                  <PreferenceToggle
                    label="Login notifications"
                    description="Get notified when your account is accessed on a new device."
                    defaultChecked
                  />
                </div>
              </section>
            )}

            {activeSection === 'Appearance' && (
              <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold text-[#1E202C]">Appearance</h2>
                <p className="mt-1 text-xs text-[#85889A]">
                  Customize how Prodexa looks on this device.
                </p>
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold text-[#323444]">Color theme</p>
                  <div className="grid grid-cols-3 gap-2">
                    {['Light', 'Dark', 'System'].map((theme, index) => (
                      <button
                        type="button"
                        key={theme}
                        className={`rounded-xl border px-3 py-3 text-xs font-semibold ${
                          index === 0
                            ? 'border-[#5B4FE9] bg-[#F7F6FF] text-[#5B4FE9]'
                            : 'border-[#E6E8F0] text-[#6E7180] hover:bg-[#F8F8FC]'
                        }`}
                      >
                        {theme}
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'Billing' && (
              <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold text-[#1E202C]">Billing</h2>
                <p className="mt-1 text-xs text-[#85889A]">
                  Your workspace is currently on the Free plan.
                </p>
                <div className="mt-5 rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] p-4">
                  <p className="text-sm font-bold text-[#292B3A]">Free Plan</p>
                  <p className="mt-1 text-xs text-[#85889A]">
                    Basic project and task management for your workspace.
                  </p>
                </div>
              </section>
            )}

            {activeSection === 'Integrations' && (
              <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold text-[#1E202C]">Integrations</h2>
                <p className="mt-1 text-xs text-[#85889A]">
                  Connect the tools you use with your Prodexa workspace.
                </p>
                <div className="mt-5 flex items-center justify-between rounded-xl border border-[#E6E8F0] p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-[#F5F6FA] p-2 text-[#6E7180]">
                      <Link2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#292B3A]">No integrations connected</p>
                      <p className="mt-1 text-[10px] text-[#85889A]">
                        Connected apps will appear here.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
