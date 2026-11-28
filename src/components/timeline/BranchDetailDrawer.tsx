import React, { useEffect, useRef } from 'react';
import { X, GitFork, ArrowRight, CornerUpLeft, Split } from 'lucide-react';
import { SimulationResult, TimelineBranch, LifeEvent } from '../../engine/types';

interface BranchDetailDrawerProps {
  isOpen: boolean;
  branch: TimelineBranch | null;
  simulation: SimulationResult;
  onClose: () => void;
  onSelectBranch: (branchId: string) => void;
  onCompareBranch?: (branchId: string) => void;
  onOpenSecondChoice?: (event: LifeEvent) => void;
}

export const BranchDetailDrawer: React.FC<BranchDetailDrawerProps> = ({
  isOpen,
  branch,
  simulation,
  onClose,
  onSelectBranch,
  onCompareBranch,
  onOpenSecondChoice,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !branch) return null;

  const isActive = simulation.activeBranchId === branch.id;
  const isRoot = branch.parentBranchId === null;
  const parentBranch = branch.parentBranchId ? simulation.branches[branch.parentBranchId] : null;

  // Split events into preserved antecedents and post-divergence continuation
  const preservedEvents = branch.events.filter((e) => e.age <= branch.branchCreationAge);
  const continuationEvents = branch.events.filter((e) => e.age > branch.branchCreationAge);

  // Check if any event has an available decision point
  const eventsWithDecision = branch.events.filter((e) => !!e.branchDecisionPoint);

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
      aria-labelledby="branch-detail-title"
    >
      <div
        ref={drawerRef}
        className="relative w-full max-w-lg h-full bg-[#11121C] border-l border-white/10 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250"
      >
        {/* Top Accent Strip */}
        <div
          className="h-1.5 w-full shrink-0"
          style={{ backgroundColor: branch.colorAccent || '#F4B978' }}
        />

        {/* Drawer Header */}
        <div className="p-6 sm:p-8 pb-5 border-b border-white/10 flex items-start justify-between gap-4 shrink-0 bg-[#0c0d16]">
          <div>
            <div className="flex items-center gap-2 mb-2 text-xs font-mono">
              <span
                className="font-bold tracking-wider uppercase px-2 py-0.5 rounded border"
                style={{
                  color: branch.colorAccent || '#F4B978',
                  borderColor: `${branch.colorAccent || '#F4B978'}40`,
                  backgroundColor: `${branch.colorAccent || '#F4B978'}15`,
                }}
              >
                {branch.shortLabel}
              </span>
              {isActive && (
                <span className="px-2 py-0.5 rounded bg-[#D9A66F]/15 text-[#D9A66F] border border-[#D9A66F]/30 font-semibold">
                  CURRENTLY EXPLORING
                </span>
              )}
              <span className="text-[#606075]">
                • Divergence: Age {branch.branchCreationAge}
              </span>
            </div>

            <h3
              id="branch-detail-title"
              className="font-heading text-xl sm:text-2xl font-bold text-[#F5F3FF]"
            >
              {branch.name}
            </h3>

            <p className="text-xs font-mono text-[#9292A5] mt-1.5 leading-relaxed">
              {branch.theme}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 text-[#9292A5] hover:text-[#F5F3FF] hover:bg-white/10 transition-colors focus:outline-none focus:ring-1 focus:ring-white/20 cursor-pointer"
            aria-label="Close branch chronicle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="p-6 sm:p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Origin & Parent Ancestry */}
          <div className="p-4 rounded-xl bg-[#0c0d16] border border-white/5 space-y-2 text-xs font-mono">
            <span className="text-[#606075] uppercase tracking-wider block">Lineage Genesis:</span>
            {isRoot ? (
              <p className="text-[#F5F3FF] leading-relaxed">
                Root Alternate Lifepath, diverged from Reality A at anchor age {simulation.user.currentAge} through the crossroads: "{simulation.user.decisionPrompt}".
              </p>
            ) : (
              <div className="space-y-1.5">
                <p className="text-[#F5F3FF] leading-relaxed">
                  Forked from <strong className="text-[#F4B978]">{parentBranch?.shortLabel} ({parentBranch?.name})</strong> at Age {branch.branchCreationAge}.
                </p>
                {branch.chosenDecision && (
                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/5 space-y-1">
                    <span className="text-[#A78BFA] block font-semibold">Chosen Decision:</span>
                    <span className="text-[#F5F3FF] font-medium block">"{branch.chosenDecision.title}"</span>
                    <span className="text-[#9292A5] text-[11px] block">{branch.chosenDecision.description}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Timeline Breakdown: Preserved Antecedents vs Continuation */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#9292A5] flex items-center justify-between">
              <span>Timeline Composition</span>
              <span className="text-[#606075]">{branch.events.length} Milestones</span>
            </h4>

            {/* Preserved Antecedents Box */}
            <div className="p-4 rounded-xl border border-white/5 bg-[#0c0d16] space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-[#77D9F7]">
                <span className="font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#77D9F7]" />
                  Preserved Antecedents (Ages ≤ {branch.branchCreationAge})
                </span>
                <span className="text-[#606075]">{preservedEvents.length} events</span>
              </div>
              <p className="text-xs text-[#9292A5] leading-relaxed">
                Prior history remains strictly identical to the parent lifepath, preserving all lessons, relationships, and foundations forged before the turning point.
              </p>
            </div>

            {/* Continuation Events Box */}
            <div className="p-4 rounded-xl border border-[#F4B978]/30 bg-[#16120c] space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-[#F4B978]">
                <span className="font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F4B978]" />
                  Divergent Continuation (Ages &gt; {branch.branchCreationAge})
                </span>
                <span className="text-[#606075]">{continuationEvents.length} events</span>
              </div>
              <div className="space-y-2 pt-1">
                {continuationEvents.map((evt) => (
                  <div key={evt.id} className="text-xs font-mono pb-2 border-b border-white/5 last:border-b-0">
                    <span className="text-[#F4B978] font-bold">Age {evt.age}: </span>
                    <span className="text-[#F5F3FF] font-medium">{evt.title}</span>
                    <p className="text-[11px] text-[#A5A5B8] font-sans mt-0.5 line-clamp-2">{evt.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Available Decision Points */}
          {eventsWithDecision.length > 0 && (
            <div className="p-4 rounded-xl bg-[#1c1813] border border-[#F4B978]/40 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-mono text-[#F4B978] font-semibold uppercase">
                <GitFork className="w-4 h-4" />
                <span>Second Choice Available</span>
              </div>
              <p className="text-xs text-[#F5F3FF] leading-relaxed">
                This branch contains an active crossroads at Age {eventsWithDecision[0].age}. You can fork an entirely new child branch from this universe.
              </p>
              {onOpenSecondChoice && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenSecondChoice(eventsWithDecision[0]);
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-[#D9A66F] text-[#0D0E12] hover:bg-[#E5B582] font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <GitFork className="w-3.5 h-3.5" />
                  <span>Choose what happens next</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-6 sm:p-8 pt-4 pb-5 border-t border-white/10 bg-[#0c0d16] flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs font-mono">
          <div className="flex items-center gap-2">
            {!isRoot && parentBranch && (
              <button
                onClick={() => onSelectBranch(parentBranch.id)}
                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#AAA9A3] hover:text-[#F3F0E9] transition-colors flex items-center gap-1.5 cursor-pointer"
                title={`Return to parent ${parentBranch.shortLabel}`}
              >
                <CornerUpLeft className="w-3.5 h-3.5 text-[#D9A66F]" />
                <span>Parent {parentBranch.shortLabel}</span>
              </button>
            )}

            {onCompareBranch && (
              <button
                onClick={() => {
                  onClose();
                  onCompareBranch(branch.id);
                }}
                className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#AAA9A3] hover:text-[#F3F0E9] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Split className="w-3.5 h-3.5 text-[#86BBD8]" />
                <span>Compare</span>
              </button>
            )}
          </div>

          <button
            onClick={() => {
              onSelectBranch(branch.id);
              onClose();
            }}
            className={`px-4 py-2.5 rounded-xl font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              isActive
                ? 'bg-white/10 text-[#F3F0E9] cursor-default'
                : 'bg-[#D9A66F] text-[#0D0E12] hover:bg-[#E5B582]'
            }`}
          >
            <span>{isActive ? 'Currently Exploring' : 'Switch to this Story'}</span>
            {!isActive && <ArrowRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
