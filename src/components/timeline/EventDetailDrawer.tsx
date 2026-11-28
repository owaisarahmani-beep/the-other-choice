import React, { useEffect, useRef } from 'react';
import { X, GitFork } from 'lucide-react';
import { LifeEvent } from '../../engine/types';

interface EventDetailDrawerProps {
  event: LifeEvent | null;
  onClose: () => void;
  onOpenSecondChoice?: (event: LifeEvent) => void;
}

export const EventDetailDrawer: React.FC<EventDetailDrawerProps> = ({ event, onClose, onOpenSecondChoice }) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!event) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  const isRealityA = event.realityType === 'reality-a';
  const accentColor = isRealityA ? '#86BBD8' : '#D9A66F';
  const realityTitle = isRealityA ? 'Your Original Path // Continuity' : 'Your Alternate Path';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#080910]/80 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-event-title"
    >
      <div
        ref={drawerRef}
        className="relative w-full max-w-lg h-full bg-[#11121C] border-l border-white/10 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250 font-body text-[#F3F0E9]"
      >
        {/* Top Minimal Strip */}
        <div
          className="h-1 w-full shrink-0"
          style={{ backgroundColor: accentColor }}
        />

        {/* Drawer Header */}
        <div className="p-6 sm:p-8 pb-4 border-b border-white/5 flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-2 text-xs font-mono">
              <span
                className="font-bold tracking-wider uppercase"
                style={{ color: accentColor }}
              >
                {realityTitle}
              </span>
              <span className="text-[#606075]">• Age {event.age}</span>
            </div>

            <h3 id="drawer-event-title" className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9]">
              {event.title}
            </h3>

            <div className="text-xs font-mono text-[#AAA9A3] mt-1 uppercase">
              Field: {event.category}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 text-[#AAA9A3] hover:text-[#F3F0E9] hover:bg-white/10 transition-colors focus:outline-none focus:ring-1 focus:ring-white/20 cursor-pointer"
            aria-label="Close chronicle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="p-6 sm:p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Narrative Chronicle */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#606075]">
              Narrative Chronicle
            </h4>
            <p className="text-sm sm:text-base text-[#F3F0E9] leading-relaxed font-normal">
              {event.description}
            </p>
          </div>

          {/* Structured Insights (if available) */}
          {(event.whyItMattered || event.whatChanged) && (
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-mono uppercase tracking-wider text-[#D9A66F]">
                Story Insights
              </h4>
              <div className="grid grid-cols-1 gap-2.5 text-xs font-sans">
                {event.whatHappened && (
                  <div className="p-3 rounded-xl bg-[#0D0E12] border border-white/5">
                    <span className="text-[#D9A66F] font-mono font-bold block mb-1">What happened:</span>
                    <p className="text-[#AAA9A3] leading-relaxed">{event.whatHappened}</p>
                  </div>
                )}
                {event.whyItMattered && (
                  <div className="p-3 rounded-xl bg-[#0D0E12] border border-white/5">
                    <span className="text-[#86BBD8] font-mono font-bold block mb-1">Why it mattered:</span>
                    <p className="text-[#AAA9A3] leading-relaxed">{event.whyItMattered}</p>
                  </div>
                )}
                {event.whatChanged && (
                  <div className="p-3 rounded-xl bg-[#0D0E12] border border-white/5">
                    <span className="text-[#F3F0E9] font-mono font-bold block mb-1">What changed:</span>
                    <p className="text-[#AAA9A3] leading-relaxed">{event.whatChanged}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Divergence Origin Context */}
          {event.divergenceContext && (
            <div className="p-4 rounded-xl bg-[#0c0d16] border border-[#D9A66F]/30 space-y-1.5 text-xs font-mono">
              <span className="text-[#D9A66F] font-semibold block uppercase">Branch Origin Context:</span>
              <p className="text-[#F3F0E9] leading-relaxed">{event.divergenceContext}</p>
            </div>
          )}

          {/* Choose what happens next Banner */}
          {event.branchDecisionPoint && (
            <div className="p-4 sm:p-5 rounded-xl bg-[#1c1813] border border-[#D9A66F]/40 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#D9A66F] font-semibold uppercase tracking-wider">
                <GitFork className="w-4 h-4 text-[#D9A66F]" />
                <span>Choose What Happens Next</span>
              </div>
              <p className="text-xs sm:text-sm text-[#F3F0E9] leading-relaxed">
                A crossroads arrives at age {event.branchDecisionPoint.age}: "{event.branchDecisionPoint.promptQuestion}". Explore 3 distinct paths forward.
              </p>
              {onOpenSecondChoice && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenSecondChoice(event);
                  }}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#D9A66F] text-[#0D0E12] hover:bg-[#E5B582] active:scale-[0.98] font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                >
                  <GitFork className="w-3.5 h-3.5" />
                  <span>Choose what happens next</span>
                </button>
              )}
            </div>
          )}

          {/* Alternate Path Echo */}
          {event.parallelReflection && (
            <div className="p-4 rounded-xl bg-[#0c0d16] border border-white/5 space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-[#86BBD8] block">
                Meanwhile, on your other path:
              </span>
              <p className="text-xs sm:text-sm text-[#AAA9A3] leading-relaxed italic">
                "{event.parallelReflection}"
              </p>
            </div>
          )}

          {/* Trade-off Reflection */}
          <div className="p-4 rounded-xl border border-white/5 space-y-2 text-xs">
            <span className="font-mono uppercase tracking-wider text-[#606075] block">
              The Trade-off Axis
            </span>
            <p className="text-[#AAA9A3] leading-relaxed">
              {isRealityA
                ? 'Secured high predictability, compound institutional trust, and structural safety at the cost of wild unscripted serendipity.'
                : 'Secured creative sovereignty, uncalculated breakthroughs, and radical novelty at the cost of structural predictability.'}
            </p>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="p-6 sm:p-8 pt-4 border-t border-white/5 flex items-center justify-between gap-3 bg-[#0c0d16] shrink-0 text-xs font-mono">
          <span className="text-[#606075]">Creative Alternate-Life Story</span>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider text-[#F3F0E9] bg-white/10 hover:bg-white/15 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
