import React, { useState } from 'react';
import { 
  GitFork, 
  ArrowLeft, 
  Split, 
  Info, 
  CheckCircle2, 
  Compass, 
  ChevronDown, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { SimulationResult, TimelineBranch } from '../../engine/types';
import { buildBranchTree, BranchTreeNode } from '../../engine/branchEngine';

interface MultiverseMapProps {
  simulation: SimulationResult;
  onSelectBranch: (branchId: string) => void;
  onInspectBranch: (branch: TimelineBranch) => void;
  onCompareBranches: (branchId1: string, branchId2: string) => void;
  onClose: () => void;
}

export const MultiverseMap: React.FC<MultiverseMapProps> = ({
  simulation,
  onSelectBranch,
  onInspectBranch,
  onCompareBranches,
  onClose,
}) => {
  const { realityA, branches, activeBranchId, user } = simulation;
  const treeNodes = buildBranchTree(simulation);
  const allBranches = Object.values(branches);

  // Mobile collapsed states for branches
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});

  const toggleCollapse = (id: string) => {
    setCollapsedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="w-full bg-[#080910] text-[#F5F3FF] min-h-screen pb-20 animate-in fade-in duration-200">
      {/* Multiverse Map Control Header */}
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
                  <Compass className="w-3.5 h-3.5" />
                  Branch Map
                </span>
                <span className="text-[#606075]">•</span>
                <span className="text-[#AAA9A3]">{allBranches.length + 1} Paths Mapped</span>
              </div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9] tracking-tight">
                All Explored Paths
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 font-mono text-xs">
            {allBranches.length > 1 && (
              <button
                onClick={() => {
                  const b1 = 'root-b';
                  const b2 = allBranches.find((b) => b.id !== 'root-b')?.id || allBranches[1]?.id || 'root-b';
                  onCompareBranches(b1, b2);
                }}
                className="px-3 py-2 rounded-lg bg-[#11121C] hover:bg-[#161724] border border-white/10 text-[#F3F0E9] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Split className="w-3.5 h-3.5 text-[#D9A66F]" />
                <span>Compare Paths</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#F3F0E9] hover:bg-white text-[#0D0E12] font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Back to Story
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Editorial Subtitle & Context Banner */}
        <div className="mb-8 p-5 rounded-2xl bg-[#0c0d16] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-mono">
          <div className="space-y-1">
            <span className="text-[#606075] uppercase tracking-wider block">Path Structure:</span>
            <p className="text-[#AAA9A3] leading-relaxed max-w-2xl font-sans text-sm">
              Every decision point forks the journey. Your original path anchors your baseline circumstances, while your alternate choices branch outward at specific chronological crossroads.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#AAA9A3] shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#86BBD8]" />
              <span>Your Original Path</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D9A66F]" />
              <span>Alternate Paths</span>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* DESKTOP STRUCTURAL MAP VIEW (>= 1024px)                        */}
        {/* ============================================================== */}
        <div className="hidden lg:block space-y-10">
          {/* TOP ROW: REALITY A (THE ANCHORED CONTINUUM) */}
          <div className="p-6 rounded-2xl bg-[#0c101a] border border-[#86BBD8]/30 shadow-[0_0_30px_rgba(134,187,216,0.05)] relative overflow-hidden">
            <div className="flex items-start justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2 py-0.5 rounded bg-[#86BBD8]/15 border border-[#86BBD8]/40 text-[#86BBD8] font-bold uppercase tracking-wider">
                    Your Original Path // Continuity
                  </span>
                  <span className="text-[#606075]">• Origin Age {user.currentAge}</span>
                  <span className="text-[#606075]">• Unbroken Continuity</span>
                </div>
                <h3 className="font-heading text-xl font-bold text-[#F3F0E9]">
                  {realityA.name}
                </h3>
                <p className="text-sm text-[#AAA9A3] max-w-3xl leading-relaxed">
                  {realityA.theme}. Continued without divergence from the age {user.currentAge} threshold: "{user.decisionPrompt}".
                </p>
              </div>

              <div className="text-right font-mono text-xs text-[#AAA9A3] shrink-0">
                <div className="text-[#86BBD8] font-bold text-sm">
                  {realityA.events.length} Synchronized Milestones
                </div>
                <div className="text-[#606075] text-[11px] mt-1">Permanent Baseline Anchor</div>
              </div>
            </div>
          </div>

          {/* DIVERGENCE CONNECTOR SPINE */}
          <div className="flex flex-col items-center justify-center -my-4 relative z-10">
            <div className="w-px h-10 bg-gradient-to-b from-[#86BBD8] to-[#D9A66F]" />
            <div className="px-3.5 py-1 rounded-full bg-[#11121C] border border-[#D9A66F]/50 text-[#D9A66F] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_15px_rgba(217,166,111,0.2)]">
              <GitFork className="w-3.5 h-3.5" />
              <span>Age {user.currentAge} Crossroads Divergence</span>
            </div>
            <div className="w-px h-10 bg-[#D9A66F]/50" />
          </div>

          {/* ALTERNATE MULTIVERSE HIERARCHY TREE */}
          <div className="space-y-8">
            {treeNodes.map((rootNode) => (
              <DesktopTreeNode
                key={rootNode.branch.id}
                node={rootNode}
                activeBranchId={activeBranchId}
                onSelectBranch={onSelectBranch}
                onInspectBranch={onInspectBranch}
                onCompareBranches={onCompareBranches}
              />
            ))}
          </div>
        </div>

        {/* ============================================================== */}
        {/* MOBILE & TABLET VERTICAL HIERARCHY (< 1024px)                 */}
        {/* Zero horizontal overflow, clear vertical structural hierarchy */}
        {/* ============================================================== */}
        <div className="lg:hidden space-y-6">
          {/* Mobile Reality A Card */}
          <div className="p-5 rounded-xl bg-[#0c101a] border border-[#77D9F7]/30 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#77D9F7] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#77D9F7]" />
                Reality A // Baseline Anchor
              </span>
              <span className="text-[#606075]">Age {user.currentAge}</span>
            </div>
            <h4 className="font-heading text-lg font-bold text-[#F5F3FF]">
              {realityA.name}
            </h4>
            <p className="text-xs text-[#A5A5B8] leading-relaxed">
              {realityA.theme}. Continuous institutional mastery without divergence.
            </p>
          </div>

          {/* Mobile Central Divergence Junction */}
          <div className="p-3 rounded-lg bg-[#11121C] border border-[#F4B978]/30 flex items-center justify-center gap-2 text-xs font-mono text-[#F4B978]">
            <GitFork className="w-4 h-4 text-[#F4B978]" />
            <span>Age {user.currentAge} Divergence Point</span>
          </div>

          {/* Mobile Alternate Branches Tree */}
          <div className="space-y-4">
            {treeNodes.map((rootNode) => (
              <MobileTreeNode
                key={rootNode.branch.id}
                node={rootNode}
                activeBranchId={activeBranchId}
                collapsedNodes={collapsedNodes}
                onToggleCollapse={toggleCollapse}
                onSelectBranch={onSelectBranch}
                onInspectBranch={onInspectBranch}
                onCompareBranches={onCompareBranches}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ========================================================================= */
/* DESKTOP TREE NODE COMPONENT (Recursive)                                   */
/* ========================================================================= */
interface DesktopTreeNodeProps {
  node: BranchTreeNode;
  activeBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onInspectBranch: (branch: TimelineBranch) => void;
  onCompareBranches: (b1: string, b2: string) => void;
}

const DesktopTreeNode: React.FC<DesktopTreeNodeProps> = ({
  node,
  activeBranchId,
  onSelectBranch,
  onInspectBranch,
  onCompareBranches,
}) => {
  const { branch, depth, children } = node;
  const isActive = activeBranchId === branch.id;
  const hasChildren = children.length > 0;

  return (
    <div className="space-y-6">
      {/* Branch Node Card */}
      <div
        className={`p-6 rounded-2xl transition-all duration-200 border relative ${
          isActive
            ? 'bg-[#1c1813] border-[#F4B978] shadow-[0_0_35px_rgba(244,185,120,0.15)] ring-1 ring-[#F4B978]'
            : 'bg-[#0e0f1a] border-white/10 hover:border-[#F4B978]/50 hover:bg-[#131422]'
        }`}
        style={{ marginLeft: `${Math.min(depth * 36, 108)}px` }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className="font-bold uppercase tracking-wider px-2 py-0.5 rounded border"
                style={{
                  color: branch.colorAccent || '#F4B978',
                  borderColor: `${branch.colorAccent || '#F4B978'}40`,
                  backgroundColor: `${branch.colorAccent || '#F4B978'}15`,
                }}
              >
                {branch.shortLabel}
              </span>

              {isActive ? (
                <span className="px-2 py-0.5 rounded bg-[#F4B978] text-[#080910] font-bold text-[11px] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  ACTIVE UNIVERSE
                </span>
              ) : (
                <span className="text-[#606075]">Divergence: Age {branch.branchCreationAge}</span>
              )}

              {branch.chosenDecision && (
                <span className="text-[#A78BFA] hidden sm:inline">
                  • Decision: "{branch.chosenDecision.title}"
                </span>
              )}
            </div>

            <h4 className="font-heading text-lg sm:text-xl font-bold text-[#F5F3FF]">
              {branch.name}
            </h4>

            <p className="text-xs sm:text-sm text-[#A5A5B8] leading-relaxed max-w-3xl">
              {branch.theme}
            </p>
          </div>

          {/* Node Actions */}
          <div className="flex items-center gap-2 font-mono text-xs shrink-0">
            <button
              onClick={() => onInspectBranch(branch)}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#9292A5] hover:text-[#F5F3FF] transition-colors cursor-pointer"
              title="Inspect branch chronicles and decisions"
            >
              <Info className="w-4 h-4" />
            </button>

            {activeBranchId !== branch.id && (
              <button
                onClick={() => onCompareBranches(activeBranchId, branch.id)}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#A78BFA] hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                title="Compare this branch with currently active branch"
              >
                <Split className="w-3.5 h-3.5" />
                <span>Compare</span>
              </button>
            )}

            <button
              onClick={() => onSelectBranch(branch.id)}
              className={`px-3.5 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-white/10 text-[#9292A5] cursor-default'
                  : 'bg-[#F4B978] text-[#080910] hover:bg-[#ffc88b]'
              }`}
            >
              {isActive ? 'Current Timeline' : 'Switch Timeline'}
            </button>
          </div>
        </div>
      </div>

      {/* Nested Children Connections */}
      {hasChildren && (
        <div className="relative pl-6 space-y-6">
          <div className="absolute left-6 top-0 bottom-6 w-px bg-white/10" />
          {children.map((childNode) => (
            <div key={childNode.branch.id} className="relative">
              <div className="absolute -left-6 top-7 w-6 h-px bg-white/10" />
              <div className="mb-2 pl-3 flex items-center gap-2 text-xs font-mono text-[#F4B978]">
                <Sparkles className="w-3 h-3" />
                <span>Second Choice at Age {childNode.branch.branchCreationAge}:</span>
                <span className="text-[#F5F3FF] font-semibold">"{childNode.branch.chosenDecision?.title}"</span>
              </div>
              <DesktopTreeNode
                node={childNode}
                activeBranchId={activeBranchId}
                onSelectBranch={onSelectBranch}
                onInspectBranch={onInspectBranch}
                onCompareBranches={onCompareBranches}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ========================================================================= */
/* MOBILE VERTICAL TREE NODE COMPONENT (< 1024px)                            */
/* ========================================================================= */
interface MobileTreeNodeProps {
  node: BranchTreeNode;
  activeBranchId: string;
  collapsedNodes: Record<string, boolean>;
  onToggleCollapse: (id: string) => void;
  onSelectBranch: (branchId: string) => void;
  onInspectBranch: (branch: TimelineBranch) => void;
  onCompareBranches: (b1: string, b2: string) => void;
}

const MobileTreeNode: React.FC<MobileTreeNodeProps> = ({
  node,
  activeBranchId,
  collapsedNodes,
  onToggleCollapse,
  onSelectBranch,
  onInspectBranch,
  onCompareBranches,
}) => {
  const { branch, depth, children } = node;
  const isActive = activeBranchId === branch.id;
  const hasChildren = children.length > 0;
  const isCollapsed = !!collapsedNodes[branch.id];

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 transition-colors ${
        isActive
          ? 'bg-[#1c1813] border-[#F4B978] ring-1 ring-[#F4B978]'
          : 'bg-[#0e0f1a] border-white/10'
      }`}
      style={{ marginLeft: `${Math.min(depth * 12, 36)}px` }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className="text-[11px] font-mono font-bold uppercase px-2 py-0.5 rounded border"
            style={{
              color: branch.colorAccent || '#F4B978',
              borderColor: `${branch.colorAccent || '#F4B978'}40`,
              backgroundColor: `${branch.colorAccent || '#F4B978'}15`,
            }}
          >
            {branch.shortLabel}
          </span>

          {isActive && (
            <span className="px-1.5 py-0.5 rounded bg-[#F4B978] text-[#080910] font-mono font-bold text-[10px]">
              ACTIVE
            </span>
          )}

          <span className="text-[11px] font-mono text-[#606075]">
            Age {branch.branchCreationAge}
          </span>
        </div>

        {hasChildren && (
          <button
            onClick={() => onToggleCollapse(branch.id)}
            className="p-1 rounded text-[#9292A5] hover:text-[#F5F3FF] cursor-pointer"
            aria-label="Toggle child branches"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      <div>
        <h5 className="font-heading text-base font-bold text-[#F5F3FF]">
          {branch.name}
        </h5>
        {branch.chosenDecision && (
          <div className="text-xs font-mono text-[#A78BFA] mt-0.5">
            Decision: "{branch.chosenDecision.title}"
          </div>
        )}
        <p className="text-xs text-[#A5A5B8] leading-relaxed mt-1 font-sans line-clamp-2">
          {branch.theme}
        </p>
      </div>

      <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2 font-mono text-xs">
        <button
          onClick={() => onInspectBranch(branch)}
          className="text-[#9292A5] hover:text-[#F5F3FF] flex items-center gap-1 text-[11px] cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" />
          <span>Details</span>
        </button>

        <div className="flex items-center gap-2">
          {activeBranchId !== branch.id && (
            <button
              onClick={() => onCompareBranches(activeBranchId, branch.id)}
              className="text-[#A78BFA] text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Split className="w-3 h-3" />
              <span>Compare</span>
            </button>
          )}

          <button
            onClick={() => onSelectBranch(branch.id)}
            className={`px-3 py-1 rounded text-[11px] font-bold cursor-pointer ${
              isActive
                ? 'bg-white/10 text-[#9292A5]'
                : 'bg-[#F4B978] text-[#080910]'
            }`}
          >
            {isActive ? 'Active' : 'Switch'}
          </button>
        </div>
      </div>

      {/* Recursive Children for Mobile */}
      {hasChildren && !isCollapsed && (
        <div className="pt-3 border-t border-white/5 space-y-3 pl-2 border-l border-l-white/10">
          {children.map((childNode) => (
            <MobileTreeNode
              key={childNode.branch.id}
              node={childNode}
              activeBranchId={activeBranchId}
              collapsedNodes={collapsedNodes}
              onToggleCollapse={onToggleCollapse}
              onSelectBranch={onSelectBranch}
              onInspectBranch={onInspectBranch}
              onCompareBranches={onCompareBranches}
            />
          ))}
        </div>
      )}
    </div>
  );
};
