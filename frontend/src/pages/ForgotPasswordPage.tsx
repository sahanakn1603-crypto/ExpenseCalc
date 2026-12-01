
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validEmail) {
      setSubmitted(true);
    }
  };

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

        {/* Success Screen */}
        {submitted ? (
          <div className="text-center pt-6 border-t border-white/10">
            <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-5" />

            <h2 className="text-2xl font-bold tracking-tight text-white">
              Request Submitted!
            </h2>

            <p className="text-slate-300 text-sm mt-3 leading-relaxed">
              If an account exists with <span className="text-white font-semibold">{email}</span>,
              password reset instructions will be sent to that email address.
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
                Forgot password?
              </h2>

              <p className="text-slate-300 text-sm mt-2">
                Enter your email address and we'll help you reset your password.
              </p>
            </div>

            {/* Form */}
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Email address
                </label>

                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none transition-colors group-focus-within:text-blue-400" />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder:text-slate-300/70 [color-scheme:dark] outline-none hover:border-white/35 focus:bg-white/15 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!validEmail}
                className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold transition-all ${
                  validEmail
                    ? 'text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-slate-950/30 active:scale-[0.99]'
                    : 'bg-white/10 text-slate-300 border border-white/15 cursor-not-allowed'
                }`}
              >
                Reset Password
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
                Back to sign in
              </Link>
            </div>

            {/* Back to landing */}
            <div className="text-center mt-5">
              <Link
                to="/"
                className="text-xs text-slate-300 hover:text-white transition-colors"
              >
                ← Back to landing page
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
