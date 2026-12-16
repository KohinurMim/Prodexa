import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, GitBranch } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [canResendConfirmation, setCanResendConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {
    configured,
    signIn,
    signInWithOAuth,
    requestPasswordReset,
    resendSignupConfirmation,
  } = useAuth();

  const validateForm = () => {
    const newErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address (e.g., name@company.com).';
    }

    if (!password) {
      newErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setMessage('');
    setCanResendConfirmation(false);
    setIsSubmitting(true);
    try {
      await signIn({ email: email.trim(), password });
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (error) {
      const emailNotConfirmed =
        error.code === 'email_not_confirmed' || /email not confirmed/i.test(error.message || '');
      setCanResendConfirmation(emailNotConfirmed);
      setMessage(
        emailNotConfirmed
          ? 'Please confirm your email address before signing in. Check your inbox or resend the confirmation link.'
          : error.message || 'Unable to sign in. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuth = async (provider) => {
    setMessage('');
    setIsSubmitting(true);
    try {
      await signInWithOAuth(provider);
    } catch (error) {
      setMessage(error.message || `Unable to sign in with ${provider}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setMessage('Enter a valid email address first to request a password reset.');
      return;
    }

    setMessage('');
    setCanResendConfirmation(false);
    try {
      await requestPasswordReset(trimmedEmail);
      setMessage('If an account exists for this email, a password reset link will be sent.');
    } catch (error) {
      setMessage(error.message || 'Unable to request a password reset.');
    }
  };

  const handleResendConfirmation = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setMessage('Enter a valid email address before requesting another confirmation link.');
      setCanResendConfirmation(false);
      return;
    }

    setIsSubmitting(true);
    try {
      await resendSignupConfirmation(trimmedEmail);
      setCanResendConfirmation(false);
      setMessage('If signup is still pending for this address, a new confirmation email has been sent.');
    } catch (error) {
      setMessage(error.message || 'Unable to resend the confirmation email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-sm border border-[#E6E8F0] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        {/* Left Form Column */}
        <div className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="flex items-center gap-2.5 mb-8">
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

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E202C] mb-1.5">
            Welcome Back
          </h1>
          <p className="text-sm text-[#6E7180] mb-7">
            Sign in to continue to your workspace
          </p>

          {!configured && (
            <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-800">
              Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable authentication.
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setCanResendConfirmation(false);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="name@company.com"
                  className={`w-full rounded-xl border bg-[#FAFBFD] pl-10 pr-4 py-2.5 text-sm text-[#1E202C] focus:bg-white focus:outline-none ${
                    errors.email
                      ? 'border-red-500 focus:border-red-500'
                      : 'border-[#E6E8F0] focus:border-[#5B4FE9]'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E202C] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border bg-[#FAFBFD] pl-10 pr-4 py-2.5 text-sm text-[#1E202C] focus:bg-white focus:outline-none ${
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

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6E7180]">Session stays signed in on this device</span>
              <button
                type="button"
                onClick={handlePasswordReset}
                className="font-semibold text-[#5B4FE9] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#5B4FE9] py-2.5 text-sm font-semibold text-white hover:bg-[#4A3ED6] transition shadow-sm cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {message && (
            <div role="status" className="mt-3 rounded-lg bg-[#F5F6FA] px-3 py-2 text-xs text-[#6E7180]">
              <p>{message}</p>
              {canResendConfirmation && (
                <button
                  type="button"
                  onClick={handleResendConfirmation}
                  disabled={isSubmitting}
                  className="mt-2 font-semibold text-[#5B4FE9] hover:underline disabled:opacity-60"
                >
                  Resend confirmation email
                </button>
              )}
            </div>
          )}

          <div className="my-5 flex items-center gap-3 text-xs text-[#6E7180]">
            <div className="h-px flex-1 bg-[#E6E8F0]" />
            <span>or continue with</span>
            <div className="h-px flex-1 bg-[#E6E8F0]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#E6E8F0] bg-white py-2.5 text-xs font-semibold text-[#1E202C] hover:bg-[#F5F6FA] transition cursor-pointer"
            >
              <span className="font-bold text-[#5B4FE9]">G</span>
              <span>Google</span>
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('github')}
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#E6E8F0] bg-white py-2.5 text-xs font-semibold text-[#1E202C] hover:bg-[#F5F6FA] transition cursor-pointer"
            >
              <GitBranch className="w-4 h-4" />
              <span>GitHub</span>
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[#6E7180]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-[#5B4FE9] hover:underline">
              Create one
            </Link>
          </p>
        </div>

        {/* Right Visual Column */}
        <div className="hidden lg:flex flex-col justify-between bg-linear-to-br from-[#EEF0FF] via-[#F5F6FA] to-[#E5E7FF] p-10">
          <div className="self-end rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-[#5B4FE9] border border-[#E6E8F0]">
            Privacy-First Workspace
          </div>

          <div className="my-auto rounded-2xl bg-white p-6 shadow-sm border border-[#E6E8F0]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#1E202C]">Sprint Velocity</span>
              <span className="rounded-full bg-[#E6F7ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#16A34A]">
                +18% On Track
              </span>
            </div>
            <div className="space-y-3">
              <div className="h-2.5 w-full rounded-full bg-[#EEF0FF] overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-[#5B4FE9]" />
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#EEF0FF] overflow-hidden">
                <div className="h-full w-3/5 rounded-full bg-[#5B4FE9]/75" />
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#EEF0FF] overflow-hidden">
                <div className="h-full w-2/3 rounded-full bg-[#5B4FE9]/55" />
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#1E202C] mb-1">
              Plan. Track. Collaborate.
            </h2>
            <p className="text-xs text-[#6E7180] leading-relaxed">
              Manage university, remote, and client projects cleanly in one unified workspace.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}