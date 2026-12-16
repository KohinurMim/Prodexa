import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, GitBranch } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const nameRegex = /^[A-Za-z\s.'-]{2,60}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function Register() {
  const [form, setForm] = useState({
    fullName: '',
    workEmail: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { configured, signUp, signInWithOAuth } = useAuth();

  const validateForm = () => {
    const newErrors = {};
    const trimmedName = form.fullName.trim();
    const trimmedEmail = form.workEmail.trim();

    if (!trimmedName) {
      newErrors.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters.';
    } else if (!nameRegex.test(trimmedName)) {
      newErrors.fullName = 'Name should only contain letters and spaces.';
    }

    if (!trimmedEmail) {
      newErrors.workEmail = 'Work email is required.';
    } else if (!emailRegex.test(trimmedEmail)) {
      newErrors.workEmail = 'Please enter a valid email address (e.g., name@domain.com).';
    }

    if (!form.password) {
      newErrors.password = 'Password is required.';
    } else if (!strongPasswordRegex.test(form.password)) {
      newErrors.password =
        'Use at least 8 characters with 1 uppercase, 1 lowercase, and 1 number.';
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Password and Confirm Password do not match.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setMessage('');
    setIsSubmitting(true);
    try {
      const { session } = await signUp({
        email: form.workEmail.trim(),
        password: form.password,
        fullName: form.fullName.trim(),
      });

      if (session) {
        navigate('/dashboard', { replace: true });
      } else {
        setMessage('Account created. Check your email to confirm your address before signing in.');
      }
    } catch (error) {
      setMessage(error.message || 'Unable to create your account. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuth = async (provider) => {
    setMessage('');
    try {
      await signInWithOAuth(provider);
    } catch (error) {
      setMessage(error.message || `Unable to sign up with ${provider}.`);
    }
  };

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-sm border border-[#E6E8F0] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left Form Column */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B4FE9] text-white font-bold">
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-xl font-extrabold text-[#1E202C]">prodexa</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E202C] mb-1">
            Create Your Account
          </h1>
          <p className="text-sm text-[#6E7180] mb-6">
            Start your productive journey
          </p>

          {!configured && (
            <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
              Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable authentication.
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => {
                    setForm({ ...form, fullName: e.target.value });
                    clearFieldError('fullName');
                  }}
                  placeholder="Rubaiya Khatun"
                  className={`w-full rounded-xl border bg-[#FAFBFD] pl-10 pr-4 py-2 text-sm text-[#1E202C] focus:bg-white focus:outline-none ${
                    errors.fullName
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-[#E6E8F0] focus:border-[#5B4FE9]'
                  }`}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={form.workEmail}
                  onChange={(e) => {
                    setForm({ ...form, workEmail: e.target.value });
                    clearFieldError('workEmail');
                  }}
                  placeholder="rubaiya@prodexa.com"
                  className={`w-full rounded-xl border bg-[#FAFBFD] pl-10 pr-4 py-2 text-sm text-[#1E202C] focus:bg-white focus:outline-none ${
                    errors.workEmail
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-[#E6E8F0] focus:border-[#5B4FE9]'
                  }`}
                />
              </div>
              {errors.workEmail && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.workEmail}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    clearFieldError('password');
                  }}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border bg-[#FAFBFD] pl-10 pr-4 py-2 text-sm text-[#1E202C] focus:bg-white focus:outline-none ${
                    errors.password
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-[#E6E8F0] focus:border-[#5B4FE9]'
                  }`}
                />
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => {
                    setForm({ ...form, confirmPassword: e.target.value });
                    clearFieldError('confirmPassword');
                  }}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border bg-[#FAFBFD] pl-10 pr-4 py-2 text-sm text-[#1E202C] focus:bg-white focus:outline-none ${
                    errors.confirmPassword
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-[#E6E8F0] focus:border-[#5B4FE9]'
                  }`}
                />
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#5B4FE9] py-2.5 text-sm font-semibold text-white hover:bg-[#4A3ED6] transition shadow-sm cursor-pointer mt-1 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          {message && (
            <p role="status" className="mt-3 rounded-lg bg-[#F5F6FA] px-3 py-2 text-xs text-[#6E7180]">
              {message}
            </p>
          )}

          <div className="my-4 flex items-center gap-3 text-xs text-[#6E7180]">
            <div className="h-px flex-1 bg-[#E6E8F0]" />
            <span>or sign up with</span>
            <div className="h-px flex-1 bg-[#E6E8F0]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#E6E8F0] bg-white py-2 text-xs font-semibold text-[#1E202C] hover:bg-[#F5F6FA] transition cursor-pointer"
            >
              <span className="font-bold text-[#5B4FE9]">G</span>
              <span>Google</span>
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('github')}
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#E6E8F0] bg-white py-2 text-xs font-semibold text-[#1E202C] hover:bg-[#F5F6FA] transition cursor-pointer"
            >
              <GitBranch className="w-4 h-4" />
              <span>GitHub</span>
            </button>
          </div>

          <p className="mt-5 text-center text-xs text-[#6E7180]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#5B4FE9] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        {/* Right Illustration Column */}
        <div className="hidden lg:flex flex-col items-center justify-center bg-linear-to-b from-[#EEF0FF] to-[#F5F6FA] p-10 text-center">
          <div className="w-48 h-48 rounded-3xl bg-white/90 shadow-sm border border-[#E6E8F0] flex items-center justify-center mb-6 p-4">
            <svg viewBox="0 0 160 160" className="w-full h-full">
              <circle cx="80" cy="80" r="56" fill="#EEF0FF" />
              <circle cx="128" cy="36" r="6" fill="#A5B4FC" />
              <circle cx="34" cy="118" r="5" fill="#C7D2FE" />
              <g transform="translate(80 80) rotate(-35)">
                <path
                  d="M0 -38 C16 -20 18 8 12 24 L-12 24 C-18 8 -16 -20 0 -38 Z"
                  fill="#5B4FE9"
                />
                <circle cx="0" cy="-8" r="7" fill="#FFFFFF" />
                <path d="M-12 10 L-24 24 L-11 22 Z" fill="#818CF8" />
                <path d="M12 10 L24 24 L11 22 Z" fill="#818CF8" />
                <path d="M-7 25 L0 40 L7 25 Z" fill="#F59E0B" />
              </g>
            </svg>
          </div>
          <h2 className="text-xl font-bold text-[#1E202C] mb-2">
            Launch Projects Faster
          </h2>
          <p className="text-sm text-[#6E7180] max-w-xs">
            Collaborate with your team, track milestones, and keep every deadline clear.
          </p>
        </div>
      </div>
    </div>
  );
}