import React from 'react';
import { X, BookOpen, Lightbulb } from 'lucide-react';
import { LearnCard } from '../../content/schema';

interface FieldGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  cards: LearnCard[];
  lessonTitle: string;
}

export const FieldGuideDrawer: React.FC<FieldGuideDrawerProps> = ({
  open,
  onClose,
  cards,
  lessonTitle,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-campus-navy/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l-2 border-slate-200">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-100 text-campus-teal flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-campus-teal">
                Field Guide
              </p>
              <h3 className="font-display font-bold text-campus-navy text-sm">{lessonTitle}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-200 text-slate-500 transition"
            aria-label="Close Field Guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {cards.map((card, i) => (
            <div key={i} className="p-4 rounded-2xl border-2 border-slate-200 bg-white space-y-2">
              <h4 className="font-display font-bold text-campus-navy text-sm">
                {i + 1}. {card.title}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">{card.body}</p>
              {card.tip && (
                <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-medium">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{card.tip}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-campus-navy text-white text-sm font-bold hover:bg-slate-800 transition"
          >
            Back to Case
          </button>
        </div>
      </div>
    </div>
  );
};
