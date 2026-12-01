
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import { registerUser } from '../services/api';

export const SignUpPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password requirements
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

  // Email validation
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // Phone validation
  const validPhone = /^\+?[0-9\s()-]{10,20}$/.test(phone.trim());

  // Confirm password validation
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  // Form validation
  const formValid =
    name.trim().length >= 2 &&
    validEmail &&
    validPhone &&
    hasMinLength &&
    hasUppercase &&
    hasNumber &&
    hasSpecialChar &&
    passwordsMatch;

  const Requirement = ({
    met,
    text,
  }: {
    met: boolean;
    text: string;
  }) => (
    <div
      className={`flex items-center gap-2 text-xs transition-colors ${
        met ? 'text-emerald-300' : 'text-slate-300'
      }`}
    >
      {met ? (
        <Check className="w-4 h-4 shrink-0 p-0.5 rounded-full bg-emerald-500/20 text-emerald-300" />
      ) : (
        <X className="w-4 h-4 shrink-0 p-0.5 rounded-full bg-white/10 text-slate-400" />
      )}
      <span>{text}</span>
    </div>
  );

  // Create account using FastAPI
  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!formValid) {
      setError('Please complete all fields correctly.');
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await registerUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
      });

      setSuccess(
        result.message || 'Account created successfully! You can now sign in.'
      );

      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-slate-300/70 [color-scheme:dark] outline-none hover:border-white/35 focus:bg-white/15 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20 transition-all';

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#334155]">
      <div className="w-full max-w-lg rounded-[1.75rem] p-px bg-white/10 shadow-2xl shadow-slate-950/30">
        <div className="w-full bg-[#1e293b] rounded-[calc(1.75rem-1px)] p-6 sm:p-9">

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
                <circle
                  cx="17"
                  cy="24"
                  r="15"
                  stroke="#60A5FA"
                  strokeWidth="4.5"
                />
                <circle
                  cx="31"
                  cy="24"
                  r="15"
                  stroke="#34D399"
                  strokeWidth="4.5"
                />
              </svg>
            </div>

            <h1 className="text-3xl font-black text-white tracking-tight flex items-center justify-center gap-2">
              Fairshare
              <span className="inline-flex items-center justify-center w-9 h-4 leading-none text-[10px] font-extrabold rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/40 uppercase tracking-wider">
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
              Create your account
            </h2>
            <p className="text-slate-300 text-sm mt-2">
              Join Fairshare and simplify shared expenses.
            </p>
          </div>

          {/* Form */}
          <form className="space-y-5" onSubmit={handleSignUp}>

            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Full name
              </label>
              <div className="relative group">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                    setSuccess('');
                  }}
                  placeholder="Enter your full name"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Email address
              </label>
              <div className="relative group">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                    setSuccess('');
                  }}
                  placeholder="you@example.com"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Phone number
              </label>
              <div className="relative group">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError('');
                    setSuccess('');
                  }}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                  required
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">
                This number will appear in your profile as read-only information.
              </p>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                    setSuccess('');
                  }}
                  placeholder="Create a password"
                  className={`${inputClass} pr-12`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Password Requirements */}
              <div className="mt-3 space-y-2 p-3.5 rounded-xl bg-white/[0.07] border border-white/15">
                <p className="text-xs font-semibold text-slate-300 mb-2">
                  Password requirements
                </p>
                <Requirement met={hasMinLength} text="At least 8 characters" />
                <Requirement met={hasUppercase} text="At least 1 uppercase letter (A-Z)" />
                <Requirement met={hasNumber} text="At least 1 number (0-9)" />
                <Requirement met={hasSpecialChar} text="At least 1 special character (!@#$...)" />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Confirm password
              </label>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError('');
                    setSuccess('');
                  }}
                  placeholder="Confirm your password"
                  className={`${inputClass} pr-12`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {confirmPassword.length > 0 && (
                <p
                  className={`text-xs mt-2 ${
                    passwordsMatch ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {passwordsMatch
                    ? 'Passwords match'
                    : 'Passwords do not match'}
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="p-3 rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-300 text-sm">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="p-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 text-emerald-300 text-sm">
                {success}
              </div>
            )}

            {/* Create Account */}
            <button
              type="submit"
              disabled={!formValid || isSubmitting}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all active:scale-[0.99] ${
                formValid && !isSubmitting
                  ? 'text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-slate-950/30'
                  : 'bg-white/10 text-slate-300 border border-white/15 cursor-not-allowed shadow-none'
              }`}
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Sign in */}
          <div className="text-center mt-7 text-sm text-slate-300">
            Already have an account?{' '}
            <Link
              to="/signin"
              className="font-bold text-sky-300 hover:text-sky-200 underline-offset-4 hover:underline transition-colors"
            >
              Sign in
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
    </div>
  );
};
