import React, { useState } from 'react';
import {
  Mail,
  Paperclip,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { InboxEvidence, Hotspot } from '../../content/schema';

interface InboxDeviceStageProps {
  evidence: InboxEvidence;
  foundGoalIds: string[];
  highlightedTargetId: string | null;
  onSelectHotspot: (hotspot: Hotspot) => void;
}

export const InboxDeviceStage: React.FC<InboxDeviceStageProps> = ({
  evidence,
  foundGoalIds,
  highlightedTargetId,
  onSelectHotspot,
}) => {
  const [showHeaders, setShowHeaders] = useState(false);
  const [hoveredUrl, setHoveredUrl] = useState<string | null>(null);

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
    if (isTargetFound(targetId)) {
      return 'ring-2 ring-emerald-500 bg-emerald-50/70';
    }
    if (highlightedTargetId === targetId) {
      return 'hint-target-ring bg-amber-50/70';
    }
    return 'hover:ring-2 hover:ring-campus-teal/60 hover:bg-teal-50/40';
  };

  return (
    <div className="w-full aspect-[16/10] sm:aspect-[16/9] bg-[#16283B] rounded-3xl border-4 border-[#0F2235] shadow-game-lg p-3 sm:p-4 flex flex-col relative overflow-hidden">
      {/* Laptop Browser Chrome */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#0F2235] rounded-t-2xl text-slate-300 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 font-bold text-slate-200 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 text-teal-400" />
            {evidence.deviceLabel}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-teal-300">
          Tap anything suspicious to inspect
        </span>
      </div>

      {/* Interactive Email Viewport */}
      <div className="flex-1 bg-white rounded-b-2xl p-4 sm:p-5 overflow-y-auto flex flex-col justify-between gap-3 relative">
        <div className="space-y-3">
          {/* Subject & Timestamp */}
          <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-slate-200">
            <h3 className="font-display font-extrabold text-campus-navy text-lg sm:text-xl">
              {evidence.subject}
            </h3>
            <span className="text-xs font-semibold text-slate-600">{evidence.timestamp}</span>
          </div>

          {/* Sender / To / Headers */}
          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => trigger('from')}
                className={`text-left px-3 py-2 rounded-xl border border-slate-300 transition flex items-center gap-2 ${ringClass('from')}`}
              >
                <span className="font-bold text-slate-600">From:</span>
                <span className="font-bold text-campus-navy">{evidence.fromName}</span>
                <code className="font-mono text-xs sm:text-sm px-2 py-0.5 rounded bg-slate-100 text-slate-900">
                  &lt;{evidence.fromAddress}&gt;
                </code>
                {isTargetFound('from') && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              </button>

              {(evidence.replyTo || evidence.spfStatus) && (
                <button
                  type="button"
                  onClick={() => setShowHeaders((v) => !v)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1 ${
                    highlightedTargetId === 'headers' && !showHeaders
                      ? 'hint-target-ring bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                  }`}
                >
                  {showHeaders ? 'Hide Security Headers' : 'Show Security Headers'}
                  {showHeaders ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => trigger('to')}
                className={`text-left px-2.5 py-1 rounded-lg transition text-slate-700 ${ringClass('to')}`}
              >
                <span className="font-semibold">To:</span> {evidence.toAddress}
              </button>
            </div>

            {showHeaders && (
              <button
                type="button"
                onClick={() => trigger('headers')}
                className={`w-full text-left p-3 rounded-xl border border-slate-300 bg-slate-50 font-mono text-xs sm:text-sm space-y-1.5 transition ${ringClass('headers')}`}
              >
                {evidence.replyTo && (
                  <div className="flex items-center justify-between gap-2">
                    <span>
                      <strong className="text-slate-600">Reply-To:</strong> {evidence.replyTo}
                    </span>
                    {isTargetFound('headers') && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                )}
                {evidence.spfStatus && (
                  <div className="flex items-center gap-2">
                    <strong className="text-slate-600">SPF Authentication:</strong>
                    <span
                      className={`px-1.5 py-0.5 rounded font-bold ${
                        evidence.spfStatus === 'FAIL'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {evidence.spfStatus}
                    </span>
                  </div>
                )}
              </button>
            )}
          </div>

          {/* Optional Urgency Banner */}
          {evidence.urgencyBanner && (
            <button
              type="button"
              onClick={() => trigger('urgency')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 border-amber-300 bg-amber-50/90 text-amber-950 text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition ${ringClass('urgency')}`}
            >
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                {evidence.urgencyBanner}
              </span>
              {isTargetFound('urgency') && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            </button>
          )}

          {/* Greeting & Body */}
          <div className="space-y-2.5 text-sm sm:text-base text-slate-800 leading-relaxed">
            <button
              type="button"
              onClick={() => trigger('greeting')}
              className={`inline-block text-left px-1.5 py-0.5 rounded-lg transition ${ringClass('greeting')}`}
            >
              {evidence.greeting}
            </button>

            {evidence.bodyParagraphs.map((p, idx) => (
              <p key={idx} className="px-1.5">
                {p}
              </p>
            ))}
          </div>

          {/* Hoverable CTA Link */}
          {evidence.ctaLink && (
            <div className="pt-1">
              <button
                type="button"
                onMouseEnter={() => setHoveredUrl(evidence.ctaLink!.actualUrl)}
                onMouseLeave={() => setHoveredUrl(null)}
                onFocus={() => setHoveredUrl(evidence.ctaLink!.actualUrl)}
                onBlur={() => setHoveredUrl(null)}
                onClick={() => trigger('link')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-indigo-200 bg-indigo-50 text-indigo-900 font-bold text-xs sm:text-sm transition ${ringClass('link')}`}
              >
                <ExternalLink className="w-4 h-4 text-indigo-600" />
                <span>{evidence.ctaLink.label}</span>
                <span className="font-mono text-[11px] text-slate-500 hidden sm:inline">
                  ({evidence.ctaLink.actualUrl})
                </span>
                {isTargetFound('link') && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              </button>
            </div>
          )}

          {/* Optional Attachment */}
          {evidence.attachment && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => trigger('attachment')}
                className={`inline-flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50 text-left transition ${ringClass('attachment')}`}
              >
                <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
                  <Paperclip className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-mono font-bold text-xs text-campus-navy">
                    {evidence.attachment.filename}
                  </p>
                  <p className="text-[11px] text-slate-500">Attachment · {evidence.attachment.size}</p>
                </div>
                {isTargetFound('attachment') && <CheckCircle2 className="w-4 h-4 text-emerald-600 ml-1" />}
              </button>
            </div>
          )}

          {/* Signature */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => trigger('signature')}
              className={`inline-block text-left px-1.5 py-0.5 rounded-lg text-xs text-slate-500 transition ${ringClass('signature')}`}
            >
              — {evidence.signature}
            </button>
          </div>
        </div>

        {/* Bottom-left Browser URL Preview Tooltip on hover */}
        {hoveredUrl && (
          <div className="sticky bottom-0 left-0 self-start mt-2 px-3.5 py-1.5 rounded-lg bg-campus-navy text-amber-200 font-mono text-xs sm:text-sm shadow flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-300" />
            <span>Link preview: {hoveredUrl}</span>
          </div>
        )}
      </div>
    </div>
  );
};
