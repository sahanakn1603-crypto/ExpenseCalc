
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const validPassword =
    hasMinLength && hasUppercase && hasNumber && hasSpecial && passwordsMatch;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validPassword) {
      setSubmitted(true);
    }
  };

  const requirements = [
    { label: 'At least 8 characters', met: hasMinLength },
    { label: 'At least one uppercase letter', met: hasUppercase },
    { label: 'At least one number', met: hasNumber },
    { label: 'At least one special character', met: hasSpecial },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[#334155]">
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
            <span className="inline-flex items-center justify-center w-9 h-4 leading-none text-[10px] font-extrabold rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/40 uppercase tracking-wider">
              AI
            </span>
          </h1>

          <p className="text-slate-300 text-sm mt-2">
            Smart Bill Settlement & Expense Engine
          </p>
        </div>

        {submitted ? (
          <div className="text-center pt-6 border-t border-white/10">
            <div className="text-emerald-400 text-5xl mb-5">✓</div>

            <h2 className="text-2xl font-bold tracking-tight text-white">
              Password Updated!
            </h2>

            <p className="text-slate-300 text-sm mt-3">
              Your password has been successfully updated in this demo.
            </p>

            <Link
              to="/signin"
              className="w-full mt-7 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-slate-950/30 transition-all"
            >
              Back to Sign In
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Heading */}
            <div className="mb-6 pt-6 border-t border-white/10 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Reset Password
              </h2>

              <p className="text-slate-300 text-sm mt-2">
                Create a new password for your account.
              </p>
            </div>

            {/* Form */}
            <form className="space-y-5" onSubmit={handleSubmit}>
              {/* New Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  New Password
                </label>

                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-11 pr-12 text-white placeholder:text-slate-300/70 outline-none hover:border-white/35 focus:bg-white/15 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20 transition-all"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Password requirements */}
              <div className="space-y-2 text-sm">
                {requirements.map((req, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-2 ${
                      req.met ? 'text-emerald-400' : 'text-slate-300'
                    }`}
                  >
                    <span>{req.met ? '✓' : '○'}</span>
                    <span>{req.label}</span>
                  </div>
                ))}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Confirm New Password
                </label>

                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />

                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-11 pr-12 text-white placeholder:text-slate-300/70 outline-none hover:border-white/35 focus:bg-white/15 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20 transition-all"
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
                      passwordsMatch ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={!validPassword}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${
                  validPassword
                    ? 'text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-slate-950/30 active:scale-[0.99]'
                    : 'bg-white/10 text-slate-300 border border-white/15 cursor-not-allowed'
                }`}
              >
                Save New Password
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Back to sign in */}
            <div className="text-center mt-7">
              <Link
                to="/signin"
                className="inline-flex items-center gap-2 text-sm font-semibold text-sky-300 hover:text-sky-200 underline-offset-4 hover:underline transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
