import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import {
  DEMO_DISPLAY_NAME,
  DEMO_PASSWORD,
  DEMO_USERNAME,
  REMEMBER_KEY,
} from '../data/seed';

interface LoginPageProps {
  onBackHome: () => void;
  onLoginSuccess: () => void;
}

type HelpTopic = null | 'forgot' | 'enroll' | 'security';

export const LoginPage: React.FC<LoginPageProps> = ({ onBackHome, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [userError, setUserError] = useState('');
  const [passError, setPassError] = useState('');
  const [helpTopic, setHelpTopic] = useState<HelpTopic>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) setUsername(saved);
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUserError('');
    setPassError('');

    const trimmed = username.trim();
    if (!trimmed) {
      setUserError('Please enter your username.');
      return;
    }

    if (trimmed.toLowerCase() !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
      setPassError(
        'The username or password you entered is incorrect. Use Mark Sylvester / Sylvester123.'
      );
      return;
    }

    try {
      if (remember) {
        localStorage.setItem(REMEMBER_KEY, DEMO_DISPLAY_NAME);
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }
    } catch {
      // Ignore storage error
    }

    onLoginSuccess();
  };

  const fillDemoCredentials = () => {
    setUsername(DEMO_DISPLAY_NAME);
    setPassword(DEMO_PASSWORD);
    setUserError('');
    setPassError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Compact Masthead */}
      <header className="bg-[#D71E28] border-b-4 border-[#FFCD41]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <BrandMark onClick={onBackHome} variant="on-red" />
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 bg-white text-[#171413] hover:bg-[#FAF8F6] font-semibold text-sm px-4 py-2 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>
      </header>

      {/* Responsive Split Screen */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Atmospheric Panel */}
        <section className="lg:col-span-6 bg-gradient-to-br from-[#01222D] via-[#044759] to-[#055A6E] text-white px-6 py-10 sm:px-12 lg:px-16 flex flex-col justify-center relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
          <div className="relative max-w-md">
            <div className="text-xs font-medium tracking-wide text-[#B8DFE8] mb-3">
              Wells Fargo Online Access
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.15] text-white">
              Welcome back to Wells Fargo Online
            </h1>
            <span className="block w-12 h-[2px] bg-[#FFCD41] my-5" aria-hidden="true" />
            <p className="text-base sm:text-lg text-[#D8ECEF] leading-relaxed">
              Sign on to review your Everyday Checking activity, manage savings transfers, pay bills, and initiate deposits or withdrawals.
            </p>
            <div className="mt-8 pt-6 border-t border-white/15 flex items-center gap-3 text-sm text-[#D8ECEF]">
              <Lock className="w-4 h-4 text-[#FFCD41] shrink-0" />
              <span>Protected with session verification and zero-liability card coverage.</span>
            </div>
          </div>
        </section>

        {/* Right Sign On Card */}
        <section className="lg:col-span-6 bg-[#FAF8F6] flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-[440px] bg-white border border-[#E4DFDA] rounded-xl p-6 sm:p-8 shadow-[0_8px_28px_rgba(23,20,19,0.06)]">
            <h2 className="font-serif text-2xl sm:text-[28px] font-semibold text-[#171413]">
              Sign On
            </h2>
            <p className="text-sm text-[#6E6663] mt-1">
              Personal Online Banking
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label htmlFor="wf-username" className="block text-sm font-medium text-[#3D3633] mb-1.5">
                  Username
                </label>
                <input
                  id="wf-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (userError) setUserError('');
                  }}
                  placeholder="Enter username"
                  autoFocus
                  className={`w-full h-11 px-3.5 rounded-md border text-base text-[#171413] bg-white placeholder:text-[#A8A09B] transition-colors ${
                    userError || passError
                      ? 'border-[#D71E28] ring-1 ring-[#D71E28]'
                      : 'border-[#B5ADAD] focus:border-[#171413]'
                  }`}
                />
                {userError && (
                  <p className="text-xs font-medium text-[#D71E28] mt-1.5">{userError}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="wf-password" className="block text-sm font-medium text-[#3D3633]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A469B] hover:underline cursor-pointer"
                  >
                    {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showPw ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <input
                  id="wf-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passError) setPassError('');
                  }}
                  placeholder="Enter password"
                  className={`w-full h-11 px-3.5 rounded-md border text-base text-[#171413] bg-white placeholder:text-[#A8A09B] transition-colors ${
                    passError
                      ? 'border-[#D71E28] ring-1 ring-[#D71E28]'
                      : 'border-[#B5ADAD] focus:border-[#171413]'
                  }`}
                />
                {passError && (
                  <p className="text-xs font-medium text-[#D71E28] mt-1.5">{passError}</p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-[#3D3633] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-4 h-4 accent-[#D71E28] rounded"
                  />
                  <span>Remember my username</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-[#D71E28] hover:bg-[#B01C24] text-white font-semibold text-base rounded-full transition-colors cursor-pointer"
              >
                Sign On
              </button>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm pt-1">
                <button
                  type="button"
                  onClick={() => setHelpTopic('forgot')}
                  className="text-[#5A469B] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => setHelpTopic('enroll')}
                  className="text-[#5A469B] hover:underline cursor-pointer"
                >
                  Enroll
                </button>
                <button
                  type="button"
                  onClick={() => setHelpTopic('security')}
                  className="text-[#5A469B] hover:underline cursor-pointer"
                >
                  Security &amp; privacy
                </button>
              </div>
            </form>

            {/* Quiet Bottom Notice */}
            <div className="mt-6 pt-4 border-t border-[#EAE4DE] text-xs text-[#6E6663] leading-relaxed">
              Demo credentials — username <strong className="text-[#171413]">Mark Sylvester</strong>, password{' '}
              <strong className="text-[#171413]">Sylvester123</strong>. This is an unofficial clone; no real money moves.
            </div>
          </div>
        </section>
      </main>

      {/* Help Modal / Mobile Sheet */}
      {helpTopic && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setHelpTopic(null)}
        >
          <div
            className="bg-white border border-[#E4DFDA] rounded-t-2xl sm:rounded-2xl max-w-md w-full p-6 shadow-xl relative"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6CEC6] rounded-full mx-auto mb-4 sm:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setHelpTopic(null)}
              className="absolute right-4 top-4 p-1.5 text-[#6E6663] hover:text-[#171413] cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-xl font-semibold text-[#171413]">
              {helpTopic === 'forgot'
                ? 'Password Recovery'
                : helpTopic === 'enroll'
                ? 'Online Enrollment'
                : 'Security & Privacy'}
            </h3>
            <p className="mt-3 text-sm text-[#4E4643] leading-relaxed">
              {helpTopic === 'forgot' &&
                'Enter your enrolled username and password, or contact Customer Service at 1-800-869-3557 to reset your credentials.'}
              {helpTopic === 'enroll' &&
                'Your Everyday Checking account is pre-enrolled for Wells Fargo Online access. Use the sign-on form to access your accounts.'}
              {helpTopic === 'security' &&
                'Your session is protected with encrypted local storage and automatic sign-off protection when you leave the portal.'}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  fillDemoCredentials();
                  setHelpTopic(null);
                }}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
              >
                Continue to Sign On
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
