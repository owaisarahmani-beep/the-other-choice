import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Split, 
  GitFork, 
  ArrowRight, 
  CheckCircle2
} from 'lucide-react';
import { SimulationResult } from '../../engine/types';
import { compareBranches } from '../../engine/branchEngine';

interface BranchComparisonProps {
  simulation: SimulationResult;
  initialBranchId1?: string;
  initialBranchId2?: string;
  onSelectBranch: (branchId: string) => void;
  onClose: () => void;
}

export const BranchComparison: React.FC<BranchComparisonProps> = ({
  simulation,
  initialBranchId1,
  initialBranchId2,
  onSelectBranch,
  onClose,
}) => {
  const allBranches = Object.values(simulation.branches);
  
  // Choose default branches for comparison
  const defaultB1 = initialBranchId1 && simulation.branches[initialBranchId1] 
    ? initialBranchId1 
    : 'root-b';
  const defaultB2 = initialBranchId2 && simulation.branches[initialBranchId2]
    ? initialBranchId2
    : allBranches.find((b) => b.id !== defaultB1)?.id || defaultB1;

  const [branchId1, setBranchId1] = useState<string>(defaultB1);
  const [branchId2, setBranchId2] = useState<string>(defaultB2);
  const [mobileActiveView, setMobileActiveView] = useState<'both' | 'branch1' | 'branch2'>('both');

  const comparison = compareBranches(simulation, branchId1, branchId2);

  if (!comparison) return null;

  const { branch1, branch2, divergenceAge, divergencePrompt, differingMilestones, dimensions } = comparison;

  const isActive1 = simulation.activeBranchId === branch1.id;
  const isActive2 = simulation.activeBranchId === branch2.id;

  return (
    <div className="w-full bg-[#080910] text-[#F5F3FF] min-h-screen pb-24 animate-in fade-in duration-200">
      {/* Top Navigation Header */}
      <div className="sticky top-0 z-30 bg-[#080910]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#9292A5] hover:text-[#F5F3FF] hover:bg-white/5 transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-white/20"
              aria-label="Return to timeline ledger"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="text-[#D9A66F] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Split className="w-3.5 h-3.5" />
                  Path Comparison
                </span>
                <span className="text-[#606075]">•</span>
                <span className="text-[#AAA9A3]">Side-by-Side Life Evaluation</span>
              </div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9] tracking-tight">
                Compare Alternate Paths
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-[#F3F0E9] font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer self-start sm:self-auto"
          >
            Back to Story
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Branch Selection Bar */}
        <div className="mb-8 p-6 rounded-2xl bg-[#0c0d16] border border-white/10 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-mono uppercase tracking-wider text-[#AAA9A3] block">
                Select Two Alternate Paths to Compare:
              </span>
              <p className="text-xs text-[#606075] font-sans">
                Notice where their paths diverged from a single turning point and how their realities compounded.
              </p>
            </div>

            {/* Mobile Perspective Filter */}
            <div className="lg:hidden flex items-center gap-1 bg-[#11121C] p-1 rounded-lg border border-white/10 text-xs font-mono">
              <button
                onClick={() => setMobileActiveView('both')}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  mobileActiveView === 'both' ? 'bg-white/15 text-white' : 'text-[#9292A5]'
                }`}
              >
                Side-by-Side
              </button>
              <button
                onClick={() => setMobileActiveView('branch1')}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  mobileActiveView === 'branch1' ? 'bg-[#F4B978]/20 text-[#F4B978]' : 'text-[#9292A5]'
                }`}
              >
                {branch1.shortLabel}
              </button>
              <button
                onClick={() => setMobileActiveView('branch2')}
                className={`px-2.5 py-1 rounded cursor-pointer ${
                  mobileActiveView === 'branch2' ? 'bg-[#F4B978]/20 text-[#F4B978]' : 'text-[#9292A5]'
                }`}
              >
                {branch2.shortLabel}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branch 1 Select Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#F4B978] block">
                Universe Primary Column:
              </label>
              <select
                value={branchId1}
                onChange={(e) => setBranchId1(e.target.value)}
                className="w-full bg-[#11121C] border border-white/10 rounded-xl px-4 py-2.5 text-xs font-mono text-[#F5F3FF] focus:outline-none focus:border-[#F4B978] cursor-pointer"
              >
                {allBranches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortLabel} — {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Branch 2 Select Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono uppercase tracking-wider text-[#A78BFA] block">
                Universe Comparison Column:
              </label>
              <select
                value={branchId2}
                onChange={(e) => setBranchId2(e.target.value)}
                className="w-full bg-[#11121C] border border-white/10 rounded-xl px-4 py-2.5 text-xs font-mono text-[#F5F3FF] focus:outline-none focus:border-[#A78BFA] cursor-pointer"
              >
                {allBranches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortLabel} — {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Divergence Point Summary Banner */}
        <div className="mb-10 p-5 rounded-2xl bg-[#11121C] border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#F4B978]/15 text-[#F4B978] shrink-0">
              <GitFork className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#A78BFA]">
                Shared Spacetime Origin
              </div>
              <h3 className="font-heading text-base font-bold text-[#F5F3FF]">
                Diverged at Age {divergenceAge}
              </h3>
              <p className="text-xs text-[#9292A5] mt-0.5 font-mono">
                Crossroads: "{divergencePrompt}"
              </p>
            </div>
          </div>

          <div className="text-xs font-mono text-[#606075] bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
            Pre-divergence history prior to Age {divergenceAge} is identical between these paths.
          </div>
        </div>

        {/* Side-by-Side Editorial Branch Headers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Column 1 Header */}
          {(mobileActiveView === 'both' || mobileActiveView === 'branch1') && (
            <div
              className={`p-6 rounded-2xl border transition-all ${
                isActive1
                  ? 'bg-[#1c1813] border-[#F4B978] ring-1 ring-[#F4B978]'
                  : 'bg-[#0c0d16] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2 text-xs font-mono">
                <span
                  className="font-bold uppercase tracking-wider px-2 py-0.5 rounded border"
                  style={{
                    color: branch1.colorAccent || '#F4B978',
                    borderColor: `${branch1.colorAccent || '#F4B978'}40`,
                    backgroundColor: `${branch1.colorAccent || '#F4B978'}15`,
                  }}
                >
                  {branch1.shortLabel}
                </span>

                {isActive1 && (
                  <span className="text-[11px] text-[#F4B978] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ACTIVE TIMELINE
                  </span>
                )}
              </div>

              <h4 className="font-heading text-xl font-bold text-[#F5F3FF] mb-1">
                {branch1.name}
              </h4>
              <p className="text-xs font-mono text-[#A5A5B8] leading-relaxed mb-4">
                {branch1.theme}
              </p>

              <button
                onClick={() => {
                  onSelectBranch(branch1.id);
                  onClose();
                }}
                className={`w-full py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isActive1
                    ? 'bg-white/10 text-[#9292A5] cursor-default'
                    : 'bg-[#F4B978] text-[#080910] hover:bg-[#ffc88b]'
                }`}
              >
                <span>{isActive1 ? 'Currently Viewing This Universe' : 'Switch to this Universe'}</span>
                {!isActive1 && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          {/* Column 2 Header */}
          {(mobileActiveView === 'both' || mobileActiveView === 'branch2') && (
            <div
              className={`p-6 rounded-2xl border transition-all ${
                isActive2
                  ? 'bg-[#1c1813] border-[#A78BFA] ring-1 ring-[#A78BFA]'
                  : 'bg-[#0c0d16] border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2 text-xs font-mono">
                <span
                  className="font-bold uppercase tracking-wider px-2 py-0.5 rounded border"
                  style={{
                    color: branch2.colorAccent || '#F4B978',
                    borderColor: `${branch2.colorAccent || '#F4B978'}40`,
                    backgroundColor: `${branch2.colorAccent || '#F4B978'}15`,
                  }}
                >
                  {branch2.shortLabel}
                </span>

                {isActive2 && (
                  <span className="text-[11px] text-[#A78BFA] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    ACTIVE TIMELINE
                  </span>
                )}
              </div>

              <h4 className="font-heading text-xl font-bold text-[#F5F3FF] mb-1">
                {branch2.name}
              </h4>
              <p className="text-xs font-mono text-[#A5A5B8] leading-relaxed mb-4">
                {branch2.theme}
              </p>

              <button
                onClick={() => {
                  onSelectBranch(branch2.id);
                  onClose();
                }}
                className={`w-full py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isActive2
                    ? 'bg-white/10 text-[#9292A5] cursor-default'
                    : 'bg-[#A78BFA] text-[#080910] hover:bg-[#c4b5fd]'
                }`}
              >
                <span>{isActive2 ? 'Currently Viewing This Universe' : 'Switch to this Universe'}</span>
                {!isActive2 && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}
        </div>

        {/* Qualitative Narrative Comparison Matrix (No fake numbers!) */}
        <div className="mb-14 space-y-4">
          <div className="text-xs font-mono uppercase tracking-wider text-[#9292A5] pb-2 border-b border-white/10">
            Qualitative Dimensional Synthesis
          </div>

          <div className="divide-y divide-white/5 border border-white/10 rounded-2xl bg-[#0c0d16] overflow-hidden">
            {dimensions.map((dim, idx) => (
              <div key={idx} className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-1">
                  <span className="text-xs font-mono text-[#A78BFA] uppercase tracking-wider block">
                    Axis {idx + 1}
                  </span>
                  <h5 className="font-heading text-base font-bold text-[#F5F3FF]">
                    {dim.dimension}
                  </h5>
                </div>

                <div className="lg:col-span-4 text-xs font-sans text-[#C5C5D8] leading-relaxed p-4 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[#F4B978] font-mono text-[11px] block mb-1 uppercase font-bold">
                    {branch1.shortLabel} Trajectory:
                  </span>
                  {dim.branch1Value}
                </div>

                <div className="lg:col-span-4 text-xs font-sans text-[#C5C5D8] leading-relaxed p-4 rounded-xl bg-white/[0.02] border border-white/5">
                  <span className="text-[#A78BFA] font-mono text-[11px] block mb-1 uppercase font-bold">
                    {branch2.shortLabel} Trajectory:
                  </span>
                  {dim.branch2Value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Milestone-by-Milestone Chronological Comparison */}
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs font-mono">
            <span className="text-[#9292A5] uppercase tracking-wider">
              Chronological Milestone Alignment
            </span>
            <span className="text-[#606075]">
              {differingMilestones.length} Synchronized Points
            </span>
          </div>

          <div className="space-y-4">
            {differingMilestones.map(({ age, event1, event2 }) => {
              const isPostDivergence = age > divergenceAge;

              return (
                <div
                  key={age}
                  className={`p-6 rounded-2xl border space-y-4 ${
                    isPostDivergence
                      ? 'bg-[#10111d] border-[#F4B978]/25'
                      : 'bg-[#0c0d16] border-white/5 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono pb-2 border-b border-white/5">
                    <span className="text-[#F5F3FF] font-bold text-sm">
                      AGE {age}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                        isPostDivergence
                          ? 'bg-[#F4B978]/15 text-[#F4B978] border border-[#F4B978]/30'
                          : 'bg-white/5 text-[#9292A5]'
                      }`}
                    >
                      {isPostDivergence ? 'Divergent Reality' : 'Preserved Antecedent'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Event 1 Card */}
                    {(mobileActiveView === 'both' || mobileActiveView === 'branch1') && (
                      <div className="space-y-1.5 p-4 rounded-xl bg-[#11121C] border border-white/5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#F4B978]">
                          <span>{branch1.shortLabel} // {event1?.category || 'milestone'}</span>
                        </div>
                        <h6 className="font-heading text-base font-bold text-[#F5F3FF]">
                          {event1?.title || 'Unknown Event'}
                        </h6>
                        <p className="text-xs text-[#A5A5B8] leading-relaxed font-sans">
                          {event1?.description || ''}
                        </p>
                      </div>
                    )}

                    {/* Event 2 Card */}
                    {(mobileActiveView === 'both' || mobileActiveView === 'branch2') && (
                      <div className="space-y-1.5 p-4 rounded-xl bg-[#11121C] border border-white/5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#A78BFA]">
                          <span>{branch2.shortLabel} // {event2?.category || 'milestone'}</span>
                        </div>
                        <h6 className="font-heading text-base font-bold text-[#F5F3FF]">
                          {event2?.title || 'Unknown Event'}
                        </h6>
                        <p className="text-xs text-[#A5A5B8] leading-relaxed font-sans">
                          {event2?.description || ''}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
