import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { updatePassword } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (password.length < 8) {
      setMessage('Your password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setMessage('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await updatePassword(password);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setMessage(error.message || 'Unable to update your password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F6FA] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E6E8F0] bg-white p-7 shadow-sm sm:p-10">
        <div className="mb-7 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B4FE9] text-white">
            <Lock className="h-4 w-4" />
          </div>
          <span className="text-xl font-extrabold text-[#1E202C]">prodexa</span>
        </div>
        <h1 className="text-2xl font-extrabold text-[#1E202C]">Set a new password</h1>
        <p className="mt-1 text-sm text-[#6E7180]">Choose a new password for your account.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-xs font-semibold text-[#1E202C]">
            New Password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm outline-none focus:border-[#5B4FE9] focus:bg-white"
            />
          </label>
          <label className="block text-xs font-semibold text-[#1E202C]">
            Confirm Password
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E6E8F0] bg-[#FAFBFD] px-3.5 py-2.5 text-sm outline-none focus:border-[#5B4FE9] focus:bg-white"
            />
          </label>
          {message && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#5B4FE9] py-2.5 text-sm font-semibold text-white transition hover:bg-[#4A3ED6] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Updating password...' : 'Update Password'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#6E7180]">
          Return to <Link to="/login" className="font-semibold text-[#5B4FE9]">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
