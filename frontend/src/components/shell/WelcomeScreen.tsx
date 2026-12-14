import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Sparkles, Play, LogIn, UserPlus, Compass } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { CharacterPortrait } from '../art/CharacterPortrait';

export const WelcomeScreen: React.FC = () => {
  const { startGuest, registerAccount, loginAccount, backendOnline, demoMode } = useGameStore();
  const [tab, setTab] = useState<'guest' | 'login' | 'register'>('guest');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [enableDemo, setEnableDemo] = useState(demoMode);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (tab === 'guest') {
        await startGuest(nickname || 'Campus Student', enableDemo);
      } else if (tab === 'register') {
        await registerAccount(nickname || 'Campus Student', email, password);
      } else {
        await loginAccount(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen overflow-y-auto relative bg-gradient-to-b from-[#0A192F] via-[#122B49] to-[#164A5B] flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Illustrated 2D Campus Skyline Backdrop */}
      <svg
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-85"
        viewBox="0 0 1440 820"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        {/* Twinkling Stars */}
        {[
          [120, 90], [280, 140], [450, 70], [640, 110], [820, 65],
          [1040, 130], [1220, 80], [1340, 160], [190, 220], [960, 200],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={idx % 2 === 0 ? 3 : 2} fill="#99F6E4" fillOpacity="0.6" />
        ))}

        {/* Drifting 2D Clouds */}
        <g className="animate-cloud" fill="#1E4466" fillOpacity="0.55">
          <rect x="100" y="130" width="160" height="36" rx="18" />
          <circle cx="145" cy="128" r="24" />
          <circle cx="195" cy="122" r="30" />
        </g>
        <g className="animate-cloud-slow" fill="#1E4466" fillOpacity="0.45">
          <rect x="1050" y="160" width="190" height="38" rx="19" />
          <circle cx="1110" cy="155" r="26" />
          <circle cx="1170" cy="150" r="32" />
        </g>

        {/* Distant Hills */}
        <path d="M0 640 Q360 540 720 620 T1440 600 L1440 820 L0 820 Z" fill="#0F2D45" />
        <path d="M0 700 Q480 630 960 695 T1440 675 L1440 820 L0 820 Z" fill="#0B2236" />

        {/* Campus Silhouette Buildings */}
        {/* Dorm Hall (Left) */}
        <g transform="translate(80, 490)">
          <rect width="190" height="190" rx="12" fill="#173854" />
          <polygon points="-10,0 95,-45 200,0" fill="#0F9D9A" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={24 + col * 54}
                y={28 + row * 46}
                width="32"
                height="26"
                rx="5"
                fill={(row + col) % 2 === 0 ? '#FDE68A' : '#264F73'}
              />
            ))
          )}
        </g>

        {/* Campus Café (Right) */}
        <g transform="translate(1130, 520)">
          <rect width="210" height="165" rx="12" fill="#1C3D5A" />
          <rect x="-8" y="30" width="226" height="24" rx="8" fill="#F59E0B" />
          <rect x="26" y="74" width="68" height="58" rx="8" fill="#FDE68A" fillOpacity="0.9" />
          <rect x="116" y="74" width="68" height="58" rx="8" fill="#99F6E4" fillOpacity="0.7" />
        </g>
      </svg>

      {/* Main Title + Start Console */}
      <div className="relative z-10 max-w-4xl w-full grid md:grid-cols-12 gap-6 items-center">
        {/* Left: Game Emblem & Character Trio */}
        <div className="md:col-span-6 text-white text-center md:text-left space-y-5">
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-400/20 border border-teal-300/40 text-teal-200 text-xs font-extrabold uppercase tracking-widest"
          >
            <ShieldCheck className="w-4 h-4 text-teal-300" />
            2D Campus Cybersecurity Game
          </motion.div>

          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.05 }}
          >
            <h1 className="font-game text-5xl sm:text-6xl font-bold tracking-tight drop-shadow-[0_6px_0_rgba(8,21,35,0.85)]">
              <span className="text-white">Cyber</span>
              <span className="text-teal-300">Aware</span>
            </h1>
            <p className="font-game text-lg text-amber-300 mt-1">
              See it. Find it. Decide.
            </p>
          </motion.div>

          <p className="text-slate-100 text-base leading-relaxed max-w-md mx-auto md:mx-0">
            Explore an interactive 2D campus, investigate realistic phishing emails, crack weak password habits, stop midnight MFA attacks, and uncover café Wi-Fi hijackers.
          </p>

          {/* Animated Character Cast */}
          <div className="flex items-center justify-center md:justify-start gap-3 pt-1">
            <div className="animate-float-bob">
              <CharacterPortrait character="alex" expression="worried" size={68} className="border-teal-300/60" />
            </div>
            <div className="animate-float-bob" style={{ animationDelay: '0.6s' }}>
              <CharacterPortrait character="maya" expression="neutral" size={68} className="border-indigo-300/60" />
            </div>
            <div className="animate-float-bob" style={{ animationDelay: '1.2s' }}>
              <CharacterPortrait character="sam" expression="relieved" size={68} className="border-amber-300/60" />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-black/25 border border-white/10">
            <span className={`w-2.5 h-2.5 rounded-full ${backendOnline ? 'bg-emerald-400' : 'bg-amber-300'}`} />
            <span className="text-slate-200">
              {backendOnline ? 'SQLite Save Server Online' : 'Offline Play Mode Ready'}
            </span>
          </div>
        </div>

        {/* Right: Tactile Arcade Start Panel */}
        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="md:col-span-6 bg-[#F8FAFC] rounded-3xl border-4 border-[#0F2235] shadow-[0_10px_0_0_rgba(7,16,28,0.65)] p-6 space-y-5"
        >
          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-200/80 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setTab('guest');
                setError(null);
              }}
              className={`py-2.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 transition ${
                tab === 'guest' ? 'bg-white text-campus-navy shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-4 h-4" /> Quick Play
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setError(null);
              }}
              className={`py-2.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 transition ${
                tab === 'login' ? 'bg-white text-campus-navy shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-4 h-4" /> Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
              }}
              className={`py-2.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 transition ${
                tab === 'register' ? 'bg-white text-campus-navy shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-4 h-4" /> Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab !== 'login' && (
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Player Tag
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Enter your name (e.g. Samir)"
                  required={tab === 'register'}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-campus-teal text-base font-semibold bg-white text-campus-navy"
                />
              </div>
            )}

            {tab !== 'guest' && (
              <>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@university.edu"
                    required
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-campus-teal text-base font-semibold bg-white text-campus-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                    Passphrase
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    minLength={6}
                    required
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-campus-teal text-base font-semibold bg-white text-campus-navy"
                  />
                </div>
              </>
            )}

            {tab === 'guest' && (
              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-indigo-50 border-2 border-indigo-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableDemo}
                  onChange={(e) => setEnableDemo(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded text-campus-indigo focus:ring-campus-indigo"
                />
                <div className="text-sm">
                  <span className="font-extrabold text-indigo-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    Presenter Demo Mode (Unlock All Cases)
                  </span>
                  <p className="text-indigo-900/80 text-xs mt-0.5 leading-relaxed">
                    Opens all Level 1 missions and the Level 2 Café Wi-Fi MITM Showcase immediately.
                  </p>
                </div>
              </label>
            )}

            {error && (
              <div className="p-2.5 rounded-xl bg-red-50 border-2 border-red-200 text-red-700 text-xs font-bold">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-2xl btn-arcade-teal font-game text-lg tracking-wide flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Play className="w-5 h-5 fill-current" />
              {loading
                ? 'Loading Campus...'
                : tab === 'guest'
                  ? 'ENTER CAMPUS MAP'
                  : tab === 'login'
                    ? 'SIGN IN & PLAY'
                    : 'CREATE PLAYER & PLAY'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};
