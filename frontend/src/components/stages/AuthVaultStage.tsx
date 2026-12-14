import React, { useState } from 'react';
import {
  KeyRound,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  Laptop,
  BellRing,
  MessageSquareWarning,
  Lock,
} from 'lucide-react';
import { AuthVaultEvidence, Hotspot } from '../../content/schema';

interface AuthVaultStageProps {
  evidence: AuthVaultEvidence;
  foundGoalIds: string[];
  highlightedTargetId: string | null;
  onSelectHotspot: (hotspot: Hotspot) => void;
  onPassphraseSolved: (goalId: string, feedback: string) => void;
  onPassphraseFailed: (reason: string, conceptTag: string) => void;
}

const NOTE_COLORS = {
  yellow: 'bg-amber-100 border-amber-300 text-amber-950 -rotate-1',
  blue: 'bg-sky-100 border-sky-300 text-sky-950 rotate-1',
  pink: 'bg-rose-100 border-rose-300 text-rose-950 rotate-1',
  green: 'bg-emerald-100 border-emerald-300 text-emerald-950 -rotate-1',
};

export const AuthVaultStage: React.FC<AuthVaultStageProps> = ({
  evidence,
  foundGoalIds,
  highlightedTargetId,
  onSelectHotspot,
  onPassphraseSolved,
  onPassphraseFailed,
}) => {
  const [passphrase, setPassphrase] = useState('');

  const findHotspot = (targetId: string) =>
    evidence.hotspots.find((h) => h.targetId === targetId);

  const isTargetFound = (targetId: string) => {
    const hs = findHotspot(targetId);
    return Boolean(hs?.goalId && foundGoalIds.includes(hs.goalId));
  };

  const trigger = (targetId: string) => {
    const hs = findHotspot(targetId);
    if (hs) onSelectHotspot(hs);
  };

  const ringClass = (targetId: string) => {
    if (isTargetFound(targetId)) return 'ring-3 ring-emerald-500';
    if (highlightedTargetId === targetId) return 'hint-target-ring';
    return 'hover:scale-[1.02] hover:ring-2 hover:ring-campus-teal';
  };

  // Variant 1: Password Audit Desk + Live Passphrase Forge
  if (evidence.variant === 'password_lab') {
    const challenge = evidence.passphraseChallenge;
    const forgeSolved = challenge ? foundGoalIds.includes(challenge.goalId) : false;

    const trimmed = passphrase.trim();
    const words = trimmed
      .split(/[\s\-_.,]+/)
      .map((w) => w.trim())
      .filter((w) => w.length >= 3);
    const hasLength = challenge ? trimmed.length >= challenge.minLength : false;
    const hasWords = challenge ? words.length >= challenge.minWords : false;
    const lower = trimmed.toLowerCase();
    const hasForbidden = challenge
      ? challenge.forbiddenTerms.some((term) => lower.includes(term.toLowerCase()))
      : false;
    const isStrong = Boolean(challenge && hasLength && hasWords && !hasForbidden);

    const handleForgeSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!challenge || forgeSolved) return;
      if (isStrong) {
        onPassphraseSolved(challenge.goalId, challenge.successFeedback);
      } else {
        let reason = 'Not quite strong enough yet: ';
        if (hasForbidden) reason += 'avoid personal info or common leaked words like Alex/2026/password.';
        else if (!hasLength) reason += `make it at least ${challenge.minLength} characters long.`;
        else reason += `use at least ${challenge.minWords} separate unrelated words.`;
        onPassphraseFailed(reason, 'password-strength');
      }
    };

    return (
      <div className="w-full aspect-[16/10] sm:aspect-[16/9] bg-[#203347] rounded-3xl border-4 border-[#0F2235] shadow-game-lg p-3 sm:p-4 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-3 py-2 bg-[#0F2235] rounded-t-2xl text-xs text-slate-200">
          <span className="font-bold flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-teal-400" />
            {evidence.deskTitle}
          </span>
          <span className="text-[11px] text-teal-300 font-semibold">
            Click risky sticky notes & forge a passphrase
          </span>
        </div>

        <div className="flex-1 bg-[#EAEFF5] rounded-b-2xl p-4 overflow-y-auto grid md:grid-cols-12 gap-4 items-stretch">
          {/* Left: Dorm Corkboard Sticky Notes */}
          <div className="md:col-span-7 bg-[#D6B88D]/40 border-2 border-[#C8A677]/60 rounded-2xl p-3 grid grid-cols-2 gap-3 content-center">
            {evidence.stickyNotes?.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => trigger(note.id)}
                className={`p-3 rounded-xl border-2 text-left shadow-sm transition relative ${NOTE_COLORS[note.color]} ${ringClass(note.id)}`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider opacity-75">
                    {note.title}
                  </span>
                  {isTargetFound(note.id) && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                </div>
                <p className="font-mono font-bold text-xs sm:text-sm break-words">{note.content}</p>
                <p className="text-[11px] opacity-75 mt-1">{note.subtext}</p>
              </button>
            ))}
          </div>

          {/* Right: Interactive Passphrase Forge */}
          {challenge && (
            <form
              onSubmit={handleForgeSubmit}
              className={`md:col-span-5 bg-white rounded-2xl border-2 border-slate-200 p-4 flex flex-col justify-between gap-3 ${
                forgeSolved
                  ? 'ring-2 ring-emerald-500 bg-emerald-50/40'
                  : highlightedTargetId === 'passphrase-forge'
                    ? 'hint-target-ring'
                    : ''
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-campus-indigo flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Passphrase Forge
                  </span>
                  {forgeSolved && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                </div>
                <p className="text-xs text-slate-600">
                  Create a fresh, memorable passphrase for Alex&apos;s campus portal:
                </p>

                <input
                  type="text"
                  value={passphrase}
                  disabled={forgeSolved}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder={challenge.placeholder}
                  className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-200 focus:border-campus-indigo focus:outline-none font-mono text-xs sm:text-sm"
                />

                {/* Live Strength Criteria */}
                <div className="space-y-1.5 text-[11px] font-semibold">
                  <div className={`flex items-center gap-1.5 ${hasLength ? 'text-emerald-700' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    At least {challenge.minLength} characters ({trimmed.length}/{challenge.minLength})
                  </div>
                  <div className={`flex items-center gap-1.5 ${hasWords ? 'text-emerald-700' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    At least {challenge.minWords} separate words ({words.length}/{challenge.minWords})
                  </div>
                  <div className={`flex items-center gap-1.5 ${!hasForbidden && trimmed.length > 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    No personal info or leaked patterns (Alex, 2026, password)
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={forgeSolved || trimmed.length === 0}
                className={`w-full py-2.5 rounded-xl font-display font-bold text-xs transition ${
                  forgeSolved
                    ? 'bg-emerald-500 text-white'
                    : 'bg-campus-indigo hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white'
                }`}
              >
                {forgeSolved ? 'Passphrase Locked In!' : 'Test & Lock Into Vault'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // Variant 2: Midnight MFA Push-Bombing Phone & Laptop Scene
  const phone = evidence.phoneScenario;
  if (!phone) return null;

  return (
    <div className="w-full aspect-[16/10] sm:aspect-[16/9] bg-[#0B1726] rounded-3xl border-4 border-[#07101C] shadow-game-lg p-3 sm:p-4 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-[#112238] rounded-t-2xl text-xs text-indigo-100">
        <span className="font-bold flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5 text-teal-400" />
          {evidence.deskTitle}
        </span>
        <span className="text-[11px] text-amber-300 font-semibold">
          Inspect the phone alerts & laptop screen
        </span>
      </div>

      <div className="flex-1 bg-gradient-to-br from-[#13263E] to-[#1D3554] rounded-b-2xl p-4 overflow-y-auto grid md:grid-cols-12 gap-4 items-center">
        {/* 2D Cartoon Smartphone */}
        <div className="md:col-span-6 bg-[#0B1522] rounded-[28px] border-4 border-slate-700 p-3.5 space-y-2.5 shadow-xl">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 px-1">
            <span>{phone.clockTime}</span>
            <span className="text-red-400 flex items-center gap-1">
              <BellRing className="w-3 h-3" /> Vibrating...
            </span>
          </div>

          {/* Push Notification Card */}
          <button
            type="button"
            onClick={() => trigger(phone.pushNotification.id)}
            className={`w-full text-left p-3 rounded-2xl bg-red-950/80 border-2 border-red-400/70 text-white space-y-1 transition ${ringClass(phone.pushNotification.id)}`}
          >
            <div className="flex items-center justify-between text-[10px] font-extrabold uppercase text-red-300">
              <span>{phone.pushNotification.app}</span>
              {isTargetFound(phone.pushNotification.id) && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="font-bold text-xs">{phone.pushNotification.title}</p>
            <p className="text-[11px] text-red-200">
              {phone.pushNotification.location} · {phone.pushNotification.device}
            </p>
          </button>

          {/* Suspicious SMS Card */}
          <button
            type="button"
            onClick={() => trigger(phone.smsMessage.id)}
            className={`w-full text-left p-3 rounded-2xl bg-amber-950/70 border-2 border-amber-400/60 text-amber-50 space-y-1 transition ${ringClass(phone.smsMessage.id)}`}
          >
            <div className="flex items-center justify-between text-[10px] font-extrabold text-amber-300">
              <span className="flex items-center gap-1">
                <MessageSquareWarning className="w-3 h-3" /> SMS · {phone.smsMessage.sender}
              </span>
              {isTargetFound(phone.smsMessage.id) && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            <p className="text-[11px] leading-snug">{phone.smsMessage.text}</p>
          </button>

          {/* Safe Local TOTP Card (Decoy) */}
          <button
            type="button"
            onClick={() => trigger(phone.safeAppCard.id)}
            className={`w-full text-left p-2.5 rounded-2xl bg-slate-800/90 border border-slate-600 text-slate-200 flex items-center justify-between transition ${ringClass(phone.safeAppCard.id)}`}
          >
            <div>
              <p className="text-[10px] font-bold text-teal-300 flex items-center gap-1">
                <Lock className="w-3 h-3" /> {phone.safeAppCard.title}
              </p>
              <p className="font-mono font-bold text-xs mt-0.5">{phone.safeAppCard.code}</p>
            </div>
            <span className="text-[10px] text-slate-400 max-w-[110px] text-right">{phone.safeAppCard.note}</span>
          </button>
        </div>

        {/* 2D Laptop Alert Monitor */}
        <div className="md:col-span-6 flex flex-col justify-center">
          <div className="bg-[#0E1A2B] rounded-2xl border-4 border-slate-700 p-4 space-y-3 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300 border-b border-slate-700 pb-2">
              <Laptop className="w-4 h-4 text-teal-400" />
              <span>Campus Security Dashboard — Alex&apos;s Laptop</span>
            </div>

            <button
              type="button"
              onClick={() => trigger(phone.laptopAlert.id)}
              className={`w-full text-left p-4 rounded-xl bg-indigo-950/90 border-2 border-indigo-400/70 text-white space-y-1.5 transition ${ringClass(phone.laptopAlert.id)}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                  {phone.laptopAlert.title}
                </span>
                {isTargetFound(phone.laptopAlert.id) && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                {phone.laptopAlert.detail}
              </p>
            </button>

            <p className="text-[11px] text-slate-400">
              Tip: Think about what had to succeed <em>before</em> an MFA prompt could appear!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
