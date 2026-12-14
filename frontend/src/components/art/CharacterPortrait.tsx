import React from 'react';
import { BackdropId, CharacterId, Expression } from '../../content/schema';

interface PortraitProps {
  character: CharacterId;
  expression: Expression;
  size?: number;
  className?: string;
}

const PALETTE: Record<
  CharacterId,
  { skin: string; hair: string; shirt: string; accent: string; bg: string }
> = {
  alex: {
    skin: '#F6C6A5',
    hair: '#243447',
    shirt: '#4F46E5',
    accent: '#818CF8',
    bg: '#E0E7FF',
  },
  maya: {
    skin: '#D69A72',
    hair: '#1F1B24',
    shirt: '#0F9D9A',
    accent: '#5EEAD4',
    bg: '#CCFBF1',
  },
  sam: {
    skin: '#E8B896',
    hair: '#6B3E26',
    shirt: '#D97706',
    accent: '#FCD34D',
    bg: '#FEF3C7',
  },
  player: {
    skin: '#F1C29B',
    hair: '#0F2235',
    shirt: '#0F2235',
    accent: '#0F9D9A',
    bg: '#E2E8F0',
  },
};

export const CharacterPortrait: React.FC<PortraitProps> = ({
  character,
  expression,
  size = 96,
  className = '',
}) => {
  const c = PALETTE[character];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`rounded-2xl border-2 border-slate-200/80 shadow-sm shrink-0 ${className}`}
      aria-label={`${character} looking ${expression}`}
    >
      <rect width="120" height="120" rx="20" fill={c.bg} />
      {/* Subtle decorative circles */}
      <circle cx="98" cy="22" r="14" fill="#ffffff" fillOpacity="0.45" />
      <circle cx="20" cy="96" r="10" fill="#ffffff" fillOpacity="0.35" />

      {/* Shoulders / Hoodie */}
      <path
        d="M18 120 C22 88, 98 88, 102 120 Z"
        fill={c.shirt}
      />
      <path d="M46 92 L60 105 L74 92" fill="none" stroke={c.accent} strokeWidth="4" strokeLinecap="round" />

      {/* Neck */}
      <rect x="52" y="72" width="16" height="18" rx="6" fill={c.skin} />

      {/* Head */}
      <circle cx="60" cy="54" r="26" fill={c.skin} />

      {/* Hair styles per character */}
      {character === 'maya' ? (
        <>
          <path d="M32 52 C32 22, 88 22, 88 52 L90 74 C82 72, 80 62, 80 48 C70 36, 50 36, 40 48 C40 62, 38 72, 30 74 Z" fill={c.hair} />
        </>
      ) : character === 'sam' ? (
        <path d="M34 48 C34 22, 86 22, 86 48 C82 36, 70 32, 60 34 C48 32, 38 38, 34 48 Z" fill={c.hair} />
      ) : (
        <path d="M33 50 C34 20, 88 20, 87 50 C80 35, 65 34, 46 37 C38 39, 36 45, 33 50 Z" fill={c.hair} />
      )}

      {/* Eyes & Eyebrows */}
      {expression === 'shocked' ? (
        <>
          <circle cx="50" cy="52" r="4.2" fill="#0F2235" />
          <circle cx="70" cy="52" r="4.2" fill="#0F2235" />
          <circle cx="51.2" cy="50.8" r="1.4" fill="#ffffff" />
          <circle cx="71.2" cy="50.8" r="1.4" fill="#ffffff" />
          <path d="M44 43 Q50 39 55 43" stroke={c.hair} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M65 43 Q70 39 76 43" stroke={c.hair} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : expression === 'worried' ? (
        <>
          <circle cx="50" cy="53" r="3.2" fill="#0F2235" />
          <circle cx="70" cy="53" r="3.2" fill="#0F2235" />
          <path d="M44 46 L55 43" stroke={c.hair} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M76 46 L65 43" stroke={c.hair} strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : expression === 'relieved' ? (
        <>
          <path d="M45 53 Q50 48 55 53" stroke="#0F2235" strokeWidth="2.8" fill="none" strokeLinecap="round" />
          <path d="M65 53 Q70 48 75 53" stroke="#0F2235" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="50" cy="53" r="3.2" fill="#0F2235" />
          <circle cx="70" cy="53" r="3.2" fill="#0F2235" />
          <path d="M45 45 Q50 43 55 45" stroke={c.hair} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M65 45 Q70 43 75 45" stroke={c.hair} strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      )}

      {/* Mouth */}
      {expression === 'shocked' ? (
        <ellipse cx="60" cy="66" rx="5" ry="6" fill="#0F2235" />
      ) : expression === 'worried' ? (
        <path d="M52 67 Q60 62 68 67" stroke="#0F2235" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      ) : expression === 'relieved' ? (
        <path d="M51 63 Q60 72 69 63" stroke="#0F2235" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M53 65 Q60 69 67 65" stroke="#0F2235" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      )}

      {/* Subtle status badge */}
      {expression === 'shocked' && (
        <g transform="translate(88, 12)">
          <circle cx="10" cy="10" r="10" fill="#EF4444" />
          <text x="10" y="14" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">!</text>
        </g>
      )}
      {expression === 'relieved' && (
        <g transform="translate(88, 12)">
          <circle cx="10" cy="10" r="10" fill="#10B981" />
          <path d="M6 10.5 L9 13.5 L14.5 7" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

export const SceneBackdropBadge: React.FC<{ backdrop: BackdropId }> = ({ backdrop }) => {
  const labels: Record<BackdropId, { title: string; gradient: string }> = {
    dorm_day: { title: 'Dorm Room · Morning', gradient: 'from-sky-100 to-indigo-100 text-indigo-900' },
    dorm_night: { title: 'Dorm Room · 11:45 PM', gradient: 'from-slate-800 to-indigo-950 text-indigo-100' },
    library: { title: 'University Library', gradient: 'from-teal-50 to-emerald-100 text-teal-900' },
    cafe_wifi: { title: 'Campus Café · Public Wi-Fi', gradient: 'from-amber-100 to-orange-100 text-amber-950' },
    freelance_desk: { title: 'Student Freelance Desk', gradient: 'from-indigo-100 to-violet-100 text-indigo-900' },
  };
  const info = labels[backdrop];
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${info.gradient}`}>
      {info.title}
    </span>
  );
};
