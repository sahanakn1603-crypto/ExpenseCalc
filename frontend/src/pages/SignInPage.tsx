
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { loginUser } from '../services/api';
import { useApp } from '../context/AppContext';
export const SignInPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { setCurrentUser } = useApp();
  // Login using FastAPI
  
const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setError('');

  try {
    setIsSubmitting(true);

    const result = await loginUser({
      email: email.trim().toLowerCase(),
      password,
    });

    const loggedInUser = {
  id: String(result.user.id),
  name: result.user.name,
  email: result.user.email,
  phone: result.user.phone ?? undefined,
  age: result.user.age ?? undefined,
  gender: result.user.gender ?? undefined,
  role: 'USER' as const,
  avatar:
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
  createdAt: new Date().toISOString(),
};

    // Update the application-wide user state immediately.
    setCurrentUser(loggedInUser);

    // Save the latest logged-in user.
    localStorage.setItem(
      'fairshare_logged_in_user',
      JSON.stringify(loggedInUser)
    );

    navigate('/dashboard', { replace: true });

  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Invalid email or password.'
    );
  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#334155]">
      <style>
  {`
    input.password-input::-ms-reveal,
    input.password-input::-ms-clear {
      display: none;
    }
  `}
</style>
      <div className="w-full max-w-lg bg-[#1e293b] border border-white/10 shadow-2xl shadow-slate-950/30 rounded-[1.75rem] p-6 sm:p-9">

        {/* Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            <svg
              viewBox="0 0 48 48"
              className="w-16 h-16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Fairshare logo"
            >
              <circle cx="17" cy="24" r="15" stroke="#60A5FA" strokeWidth="4.5" />
              <circle cx="31" cy="24" r="15" stroke="#34D399" strokeWidth="4.5" />
            </svg>
          </div>

          <h1 className="text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
            Fairshare
            <span className="inline-flex items-center justify-center w-9 h-5 leading-none text-[10px] font-extrabold rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/40 uppercase tracking-wider">
              AI
            </span>
          </h1>

          <p className="text-slate-300 text-sm mt-2">
            Smart Bill Settlement & Expense Engine
          </p>
        </div>

        {/* Heading */}
        <div className="mb-6 pt-6 border-t border-white/10 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h2>

          <p className="text-slate-300 text-sm mt-2">
            Sign in to manage your groups and shared expenses.
          </p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSignIn}>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-slate-200 mb-2">
              Email address
            </label>

            <div className="relative group">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none transition-colors group-focus-within:text-blue-400" />

              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder="you@example.com"
                required
                className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-slate-300/70 [color-scheme:dark] outline-none hover:border-white/35 focus:bg-white/15 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-slate-200">
                Password
              </label>

              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-sky-300 hover:text-sky-200 underline-offset-4 hover:underline transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative group">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none transition-colors group-focus-within:text-blue-400" />

              <input
  type={showPassword ? 'text' : 'password'}
  value={password}
  onChange={(e) => {
    setPassword(e.target.value);
    setError('');
  }}
  placeholder="Enter your password"
  required
  className="password-input w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-11 pr-12 text-white placeholder:text-slate-300/70 [color-scheme:dark] outline-none hover:border-white/35 focus:bg-white/15 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20 transition-all"
/>

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-300 text-sm">
              {error}
            </div>
          )}

          {/* Sign In */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold shadow-lg shadow-slate-950/30 transition-all active:scale-[0.99]"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
            {!isSubmitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Sign up */}
        <div className="text-center mt-7 text-sm text-slate-300">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="font-bold text-sky-300 hover:text-sky-200 underline-offset-4 hover:underline transition-colors"
          >
            Create account
          </Link>
        </div>

        {/* Back */}
        <div className="text-center mt-5">
          <Link
            to="/"
            className="text-xs text-slate-300 hover:text-white transition-colors"
          >
            ← Back to landing page
          </Link>
        </div>
      </div>
    </div>
  );
};
