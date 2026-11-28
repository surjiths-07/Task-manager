import React, { useState } from 'react';
import { useTaskFlow } from '../context/TaskFlowContext';
import { BrandLogo } from './BrandLogo';

export const SignInPage: React.FC = () => {
  const {
    signInWithPassword,
    signUpWithPassword,
    signInWithGoogle,
    isSupabaseConfigured,
    apiError,
    clearApiError,
  } = useTaskFlow();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearApiError();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid work email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithPassword(email, password);
      } else {
        const res = await signUpWithPassword(email, password, name);
        if (res.needsEmailConfirmation) {
          setInfoMsg(
            'Account created! Check your inbox to confirm your email address, then sign in.'
          );
          setMode('signin');
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    clearApiError();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google OAuth failed. Ensure Google provider is enabled in Supabase.'
      );
      setSubmitting(false);
    }
  };

  const activeError = errorMsg ?? apiError;

  return (
    <main className="w-full min-h-screen flex items-center justify-center p-space-md bg-surface">
      <div className="w-full max-w-7xl mx-auto rounded-xl overflow-hidden shadow-2xl bg-surface-container-lowest grid grid-cols-1 lg:grid-cols-12 min-h-[720px]">
        {/* Left Pane: Authentication Form (Col 1-6) */}
        <div className="lg:col-span-6 flex flex-col justify-between p-space-md sm:p-space-lg lg:p-space-xl bg-surface-container-lowest">
          <div className="w-full max-w-md mx-auto">
            <div className="flex items-center space-x-space-sm mb-space-lg">
              <BrandLogo />
              <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight font-bold">
                TaskFlow
              </span>
              <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-primary font-label-xs text-label-xs uppercase tracking-wider font-semibold ml-2">
                v3.4
              </span>
            </div>

            <div className="space-y-space-xs mb-space-lg">
              <h1 className="font-headline-md text-headline-md text-on-surface font-semibold tracking-tight">
                {mode === 'signin' ? 'Welcome back' : 'Create your workspace'}
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                {mode === 'signin'
                  ? 'Sign in to access your projects, tasks, and team sprint analytics.'
                  : 'Get started with Kinetic Clarity for high-velocity team execution.'}
              </p>
            </div>

            {!isSupabaseConfigured && (
              <div className="mb-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-900 font-body-sm text-body-sm">
                <strong>Supabase not configured:</strong> Add <code>VITE_SUPABASE_URL</code> and{' '}
                <code>VITE_SUPABASE_ANON_KEY</code> to your root <code>.env</code> file to enable
                authentication.
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              disabled={submitting || !isSupabaseConfigured}
              onClick={handleGoogleAuth}
              className="w-full flex items-center justify-center space-x-3 py-2.5 px-4 rounded-lg bg-surface-container-low hover:bg-surface-container disabled:opacity-50 transition-all duration-200 text-on-surface font-label-md text-label-md group shadow-sm"
            >
              <svg aria-hidden="true" className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
              <span className="group-hover:text-primary transition-colors">
                Continue with Google
              </span>
            </button>

            <div className="relative flex items-center justify-center my-space-lg">
              <div className="w-full h-px bg-surface-container-highest" />
              <span className="absolute px-3 bg-surface-container-lowest text-on-surface-variant font-label-xs text-label-xs uppercase tracking-wider">
                or {mode === 'signin' ? 'sign in with email' : 'sign up with email'}
              </span>
            </div>

            {activeError && (
              <div className="mb-4 px-3 py-2 rounded-lg bg-error-container text-on-error-container font-body-sm text-body-sm">
                {activeError}
              </div>
            )}

            {infoMsg && (
              <div className="mb-4 px-3 py-2 rounded-lg bg-tertiary-fixed/50 text-tertiary font-body-sm text-body-sm font-medium">
                {infoMsg}
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <div>
                  <label
                    className="block font-label-sm text-label-sm text-on-surface font-medium mb-1.5"
                    htmlFor="fullName"
                  >
                    Full name
                  </label>
                  <div className="relative flex items-center rounded-lg bg-surface-container-low focus-within:bg-surface-container-lowest transition-colors shadow-sm">
                    <span className="absolute left-3 text-outline pointer-events-none material-symbols-outlined text-[19px]">
                      person
                    </span>
                    <input
                      id="fullName"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full h-[40px] pl-10 pr-3 bg-transparent text-on-surface placeholder:text-outline font-body-md text-body-md rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  className="block font-label-sm text-label-sm text-on-surface font-medium mb-1.5"
                  htmlFor="email"
                >
                  Email address
                </label>
                <div className="relative flex items-center rounded-lg bg-surface-container-low focus-within:bg-surface-container-lowest transition-colors shadow-sm">
                  <span className="absolute left-3 text-outline pointer-events-none material-symbols-outlined text-[19px]">
                    mail
                  </span>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-[40px] pl-10 pr-3 bg-transparent text-on-surface placeholder:text-outline font-body-md text-body-md rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  className="block font-label-sm text-label-sm text-on-surface font-medium mb-1.5"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative flex items-center rounded-lg bg-surface-container-low focus-within:bg-surface-container-lowest transition-colors shadow-sm">
                  <span className="absolute left-3 text-outline pointer-events-none material-symbols-outlined text-[19px]">
                    lock
                  </span>
                  <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full h-[40px] pl-10 pr-10 bg-transparent text-on-surface placeholder:text-outline font-body-md text-body-md rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-container"
                    required
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPw((p) => !p)}
                    className="absolute right-3 text-outline hover:text-on-surface focus:outline-none transition-colors"
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    id="remember"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary-container bg-surface-container-low border-0 cursor-pointer accent-primary"
                  />
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Remember me for 30 days
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInfoMsg('Password reset is managed through Supabase Auth email recovery.')
                  }
                  className="font-label-sm text-label-sm text-primary hover:text-primary-container font-medium transition-colors"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting || !isSupabaseConfigured}
                className="w-full h-11 mt-2 flex items-center justify-center space-x-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-on-primary font-label-md text-label-md font-semibold shadow-md hover:shadow-lg hover:shadow-primary/20 active:scale-[0.99] disabled:opacity-60 transition-all duration-200 group"
              >
                <span>
                  {submitting
                    ? 'Authenticating...'
                    : mode === 'signin'
                      ? 'Sign In to TaskFlow'
                      : 'Create Account'}
                </span>
                <span className="material-symbols-outlined text-[18px] transform group-hover:translate-x-1 transition-transform">
                  arrow_forward
                </span>
              </button>
            </form>

            <p className="text-center font-body-sm text-body-sm text-on-surface-variant mt-space-md">
              {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setInfoMsg(null);
                  setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                }}
                className="font-label-sm text-label-sm text-primary hover:underline font-semibold ml-1"
              >
                {mode === 'signin' ? 'Create one free' : 'Sign in instead'}
              </button>
            </p>
          </div>

          <div className="w-full max-w-md mx-auto pt-space-md text-center">
            <p className="font-label-xs text-label-xs text-outline flex items-center justify-center space-x-1">
              <span className="material-symbols-outlined text-[14px]">verified_user</span>
              <span>Secured by Supabase Auth &amp; PostgreSQL RLS</span>
              <span className="mx-1">•</span>
              <span>Kinetic Clarity UI</span>
            </p>
          </div>
        </div>

        {/* Right Pane: Hero Experience & Dynamic Analytics Showcase (Col 7-12) */}
        <div className="lg:col-span-6 relative flex flex-col justify-between p-space-md sm:p-space-lg lg:p-space-xl bg-gradient-to-br from-[#1E1B4B] via-[#2E2875] to-[#312E81] text-white overflow-hidden">
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-secondary-container/30 blur-3xl pointer-events-none" />
          <div className="absolute top-1/2 -left-20 w-64 h-64 rounded-full bg-primary-container/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 right-1/4 w-72 h-72 rounded-full bg-tertiary-fixed-dim/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-white/90 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse" />
              <span className="font-label-xs text-label-xs font-medium tracking-wide">
                Live Sprint Analytics
              </span>
            </div>
            <span className="font-label-xs text-label-xs text-white/60">Q3 Product Track</span>
          </div>

          <div className="relative z-10 my-auto py-space-md space-y-space-md">
            <div className="p-space-md rounded-xl bg-white/10 backdrop-blur-xl shadow-xl shadow-black/20">
              <div className="flex items-start justify-between mb-space-sm">
                <div>
                  <p className="font-label-xs text-label-xs uppercase tracking-wider text-white/70">
                    Team Throughput
                  </p>
                  <h2 className="font-headline-md text-headline-md font-bold text-white tracking-tight flex items-center space-x-2">
                    <span>Sprint Velocity</span>
                    <span className="font-label-sm text-label-sm text-tertiary-fixed bg-tertiary-container/60 px-2 py-0.5 rounded-md font-medium inline-flex items-center">
                      <span className="material-symbols-outlined text-[14px] mr-0.5">
                        trending_up
                      </span>
                      +24%
                    </span>
                  </h2>
                </div>
                <div className="p-2 rounded-lg bg-white/5">
                  <span className="material-symbols-outlined text-white/80 text-[20px]">
                    insights
                  </span>
                </div>
              </div>

              <div className="w-full h-14 my-2">
                <svg
                  className="w-full h-full overflow-visible"
                  fill="none"
                  preserveAspectRatio="none"
                  viewBox="0 0 320 56"
                >
                  <defs>
                    <linearGradient id="velocityGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#818CF8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#818CF8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 45 C40 40, 60 48, 90 32 C120 18, 150 28, 180 20 C210 12, 240 24, 270 10 C290 2, 305 6, 320 4 L320 56 L0 56 Z"
                    fill="url(#velocityGrad)"
                  />
                  <path
                    d="M0 45 C40 40, 60 48, 90 32 C120 18, 150 28, 180 20 C210 12, 240 24, 270 10 C290 2, 305 6, 320 4"
                    stroke="#818CF8"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                  />
                  <circle className="drop-shadow-md" cx="270" cy="10" fill="#FFFFFF" r="3.5" />
                  <circle className="drop-shadow-md" cx="320" cy="4" fill="#67F4B7" r="3.5" />
                </svg>
              </div>

              <div className="space-y-2 mt-space-sm pt-2">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/20">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-tertiary-container text-tertiary-fixed flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-[14px]">check</span>
                    </span>
                    <span className="font-body-sm text-body-sm text-white/90 truncate line-through opacity-80">
                      Finalize Design Tokens
                    </span>
                  </div>
                  <span className="font-label-xs text-label-xs px-2 py-0.5 rounded bg-tertiary-container/80 text-tertiary-fixed font-medium flex-shrink-0">
                    Done
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/20">
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-white/10 text-white/70 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-[13px]">pending</span>
                    </span>
                    <span className="font-body-sm text-body-sm text-white font-medium truncate">
                      Design iOS Widgets
                    </span>
                  </div>
                  <span className="font-label-xs text-label-xs px-2 py-0.5 rounded bg-secondary-container/60 text-secondary-fixed font-medium flex-shrink-0">
                    In Progress
                  </span>
                </div>
              </div>
            </div>

            <div className="p-space-md rounded-xl bg-white/10 backdrop-blur-md shadow-lg shadow-black/10">
              <p className="font-body-sm text-body-sm text-white/90 leading-relaxed italic">
                “TaskFlow unified our product roadmap and cut sprint review overhead by 40%. It's
                the fastest workflow tool we've used.”
              </p>
              <div className="flex items-center space-x-3 mt-space-sm pt-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-secondary to-primary-container flex items-center justify-center font-bold text-white text-xs ring-2 ring-white/30">
                  AM
                </div>
                <div className="min-w-0">
                  <h3 className="font-label-sm text-label-sm text-white font-semibold truncate leading-tight">
                    Alex Morgan
                  </h3>
                  <p className="font-label-xs text-label-xs text-white/60 truncate">
                    Lead Product Manager
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-space-sm">
            <p className="font-label-xs text-label-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">
              Native Real-Time Sync
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { icon: 'chat', label: 'Slack' },
                { icon: 'terminal', label: 'GitHub' },
                { icon: 'palette', label: 'Figma' },
                { icon: 'format_list_bulleted', label: 'Linear' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 backdrop-blur-sm transition-colors cursor-default"
                >
                  <span className="material-symbols-outlined text-[15px] text-white/80">
                    {item.icon}
                  </span>
                  <span className="font-label-xs text-label-xs font-medium text-white/90">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
