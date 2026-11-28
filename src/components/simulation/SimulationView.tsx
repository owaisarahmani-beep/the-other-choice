import React, { useState, useEffect } from 'react';
import { 
  SimulationResult, 
  LifeEvent, 
  LifeTimeline, 
  BranchDecision, 
  TimelineBranch,
  PersonalReflection
} from '../../engine/types';
import { ParallelTimeline } from '../timeline/ParallelTimeline';
import { EventDetailDrawer } from '../timeline/EventDetailDrawer';
import { BranchLineageBar } from '../timeline/BranchLineageBar';
import { SecondChoiceModal } from '../timeline/SecondChoiceModal';
import { BranchDetailDrawer } from '../timeline/BranchDetailDrawer';
import { MultiverseMap } from './MultiverseMap';
import { BranchComparison } from './BranchComparison';
import { ArchiveModal } from './ArchiveModal';
import { StoryReader } from './StoryReader';
import { ReflectionsPanel } from './ReflectionsPanel';
import { 
  ArrowLeft, 
  Plus, 
  GitFork, 
  BookOpen, 
  Columns, 
  Map, 
  Split, 
  MessageSquare, 
  Sparkles
} from 'lucide-react';
import { SITUATION_LABELS } from '../../engine/generator';
import { createBranch, switchActiveBranch } from '../../engine/branchEngine';
import { saveSimulation } from '../../utils/storage';

interface SimulationViewProps {
  simulation: SimulationResult;
  onNewSimulation: () => void;
  onExit: () => void;
  onOpenMyStories?: () => void;
  onSimulationUpdate?: (updated: SimulationResult) => void;
}

export const SimulationView: React.FC<SimulationViewProps> = ({
  simulation: initialSimulation,
  onNewSimulation,
  onExit,
  onOpenMyStories,
  onSimulationUpdate,
}) => {
  const [currentSim, setCurrentSim] = useState<SimulationResult>(initialSimulation);
  const [selectedEvent, setSelectedEvent] = useState<LifeEvent | null>(null);
  const [secondChoiceEvent, setSecondChoiceEvent] = useState<LifeEvent | null>(null);
  const [viewMode, setViewMode] = useState<'story' | 'timeline' | 'map' | 'compare' | 'reflections'>('story');
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [inspectingBranch, setInspectingBranch] = useState<TimelineBranch | null>(null);
  const [compareBranches, setCompareBranches] = useState<{ b1?: string; b2?: string }>({});

  // Sync state if initialSimulation prop changes from outside
  useEffect(() => {
    setCurrentSim(initialSimulation);
  }, [initialSimulation]);

  const { user, realityA } = currentSim;

  // Resolve currently active branch
  const activeBranchId = currentSim.activeBranchId || 'root-b';
  const activeBranch =
    currentSim.branches[activeBranchId] ||
    currentSim.branches['root-b'] ||
    Object.values(currentSim.branches)[0];

  // Construct active timeline B for the parallel view
  const activeTimelineB: LifeTimeline = {
    id: activeBranch.id,
    realityId: 'reality-b',
    name: activeBranch.name,
    theme: activeBranch.theme,
    colorAccent: activeBranch.colorAccent,
    events: activeBranch.events,
    overallMetrics: currentSim.realityB.overallMetrics,
  };

  const handleSelectBranch = (branchId: string) => {
    const updated = switchActiveBranch(currentSim, branchId);
    setCurrentSim(updated);
    saveSimulation(updated);
    onSimulationUpdate?.(updated);
  };

  const handleConfirmBranch = (decision: BranchDecision) => {
    if (!secondChoiceEvent) return;
    const { simulation: updated } = createBranch({
      simulation: currentSim,
      parentBranchId: activeBranch.id,
      parentEventId: secondChoiceEvent.id,
      decision,
    });
    setCurrentSim(updated);
    saveSimulation(updated);
    onSimulationUpdate?.(updated);
    setSecondChoiceEvent(null);
  };

  const handleOpenSecondChoice = (event: LifeEvent) => {
    setSecondChoiceEvent(event);
  };

  const handleOpenCompare = (b1?: string, b2?: string) => {
    const defaultB1 = b1 || activeBranch.id;
    const allBranches = Object.values(currentSim.branches);
    const defaultB2 = b2 || allBranches.find((b) => b.id !== defaultB1)?.id || defaultB1;
    setCompareBranches({ b1: defaultB1, b2: defaultB2 });
    setViewMode('compare');
  };

  const handleUpdateReflections = (newReflections: PersonalReflection[]) => {
    const updated: SimulationResult = {
      ...currentSim,
      reflections: newReflections,
    };
    setCurrentSim(updated);
    saveSimulation(updated);
    onSimulationUpdate?.(updated);
  };

  const reflectionCount = currentSim.reflections?.length || 0;

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F3F0E9] selection:bg-[#D9A66F]/30 selection:text-[#F3F0E9] pb-24 font-body">
      {/* Top Application Bar */}
      <header className="sticky top-0 z-40 bg-[#0D0E12]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand & Back Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenMyStories || onExit}
              className="p-1.5 rounded-lg text-[#AAA9A3] hover:text-[#F3F0E9] hover:bg-white/5 transition-colors focus:outline-none focus:ring-1 focus:ring-white/20 cursor-pointer"
              aria-label="Return to My Stories"
              title="Return to My Stories"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="relative w-6 h-6 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-[#86BBD8]/50" />
                <div className="absolute inset-0.5 rounded-full border border-[#D9A66F]/50" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#F3F0E9]" />
              </div>
              <span className="font-heading font-bold text-sm tracking-wider text-[#F3F0E9]">
                THE OTHER CHOICE
              </span>
            </div>
          </div>

          {/* Central View Switcher Tabs (Story-First) */}
          <div className="hidden md:flex items-center gap-1 bg-[#17181D] border border-white/10 p-1 rounded-xl text-xs font-mono">
            <button
              onClick={() => setViewMode('story')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'story'
                  ? 'bg-[#D9A66F]/20 text-[#D9A66F] font-bold border border-[#D9A66F]/30'
                  : 'text-[#AAA9A3] hover:text-[#F3F0E9]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Story</span>
            </button>

            <button
              onClick={() => setViewMode('timeline')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-white/10 text-[#F3F0E9] font-bold'
                  : 'text-[#AAA9A3] hover:text-[#F3F0E9]'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Timeline</span>
            </button>

            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#86BBD8]/20 text-[#86BBD8] font-bold border border-[#86BBD8]/30'
                  : 'text-[#AAA9A3] hover:text-[#F3F0E9]'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Branches</span>
            </button>

            <button
              onClick={() => handleOpenCompare()}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'compare'
                  ? 'bg-[#D9A66F]/20 text-[#D9A66F] font-bold border border-[#D9A66F]/30'
                  : 'text-[#AAA9A3] hover:text-[#F3F0E9]'
              }`}
            >
              <Split className="w-3.5 h-3.5" />
              <span>Compare</span>
            </button>

            <button
              onClick={() => setViewMode('reflections')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'reflections'
                  ? 'bg-white/15 text-[#F3F0E9] font-bold'
                  : 'text-[#AAA9A3] hover:text-[#F3F0E9]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#D9A66F]" />
              <span>Reflections</span>
              {reflectionCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#D9A66F]/20 text-[#D9A66F]">
                  {reflectionCount}
                </span>
              )}
            </button>
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenMyStories || (() => setIsArchiveOpen(true))}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium text-[#F3F0E9] bg-[#17181D] hover:bg-[#1E1F26] border border-white/10 transition-all flex items-center gap-1.5 cursor-pointer"
              title="View all your saved stories"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#D9A66F]" />
              <span className="hidden sm:inline">My Stories</span>
            </button>

            <button
              onClick={onNewSimulation}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-[#0D0E12] bg-[#D9A66F] hover:bg-[#E5B582] transition-colors flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Story</span>
            </button>

            <button
              onClick={onExit}
              className="px-3 py-1.5 rounded-lg text-xs font-mono text-[#AAA9A3] hover:text-[#F3F0E9] bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
            >
              Home
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden bg-[#13141B] border-b border-white/10 px-2 py-2 flex items-center justify-around text-xs font-mono">
        <button
          onClick={() => setViewMode('story')}
          className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
            viewMode === 'story' ? 'bg-[#D9A66F]/20 text-[#D9A66F] font-bold' : 'text-[#AAA9A3]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Story</span>
        </button>

        <button
          onClick={() => setViewMode('timeline')}
          className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
            viewMode === 'timeline' ? 'bg-white/15 text-[#F3F0E9] font-bold' : 'text-[#AAA9A3]'
          }`}
        >
          <Columns className="w-3.5 h-3.5" />
          <span>Timeline</span>
        </button>

        <button
          onClick={() => setViewMode('map')}
          className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
            viewMode === 'map' ? 'bg-[#86BBD8]/20 text-[#86BBD8] font-bold' : 'text-[#AAA9A3]'
          }`}
        >
          <Map className="w-3.5 h-3.5" />
          <span>Branches</span>
        </button>

        <button
          onClick={() => setViewMode('reflections')}
          className={`px-2.5 py-1 rounded-md flex items-center gap-1 ${
            viewMode === 'reflections' ? 'bg-white/15 text-[#F3F0E9] font-bold' : 'text-[#AAA9A3]'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Reflect</span>
        </button>
      </div>

      {/* View Mode Router */}
      {viewMode === 'story' ? (
        <StoryReader
          simulation={currentSim}
          activeBranch={activeBranch}
          realityA={realityA}
          onOpenSecondChoice={handleOpenSecondChoice}
          onSelectEvent={(evt) => setSelectedEvent(evt)}
          onSwitchView={(v) => setViewMode(v)}
          onOpenReflections={() => setViewMode('reflections')}
          onUpdateReflections={handleUpdateReflections}
        />
      ) : viewMode === 'reflections' ? (
        <ReflectionsPanel
          simulation={currentSim}
          activeBranch={activeBranch}
          onUpdateReflections={handleUpdateReflections}
          onClose={() => setViewMode('story')}
        />
      ) : viewMode === 'map' ? (
        <MultiverseMap
          simulation={currentSim}
          onSelectBranch={(id) => {
            handleSelectBranch(id);
            setViewMode('story');
          }}
          onInspectBranch={(b) => setInspectingBranch(b)}
          onCompareBranches={(b1, b2) => {
            setCompareBranches({ b1, b2 });
            setViewMode('compare');
          }}
          onClose={() => setViewMode('story')}
        />
      ) : viewMode === 'compare' ? (
        <BranchComparison
          simulation={currentSim}
          initialBranchId1={compareBranches.b1}
          initialBranchId2={compareBranches.b2}
          onSelectBranch={(id) => {
            handleSelectBranch(id);
            setViewMode('story');
          }}
          onClose={() => setViewMode('story')}
        />
      ) : (
        /* Parallel Timeline Ledger Viewport */
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          {/* Header Summary */}
          <div className="mb-10 pb-8 border-b border-white/10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#86BBD8]">
                  Personal Alternate-Life Story // Anchor Point: Age {user.currentAge}
                </div>
                <h1 className="font-heading text-2xl sm:text-4xl font-bold tracking-tight text-[#F3F0E9]">
                  {currentSim.title || `The Two Lives of ${user.displayName}`}
                </h1>
                <p className="text-sm text-[#AAA9A3] leading-relaxed max-w-xl">
                  Anchored at age {user.currentAge} as someone {SITUATION_LABELS[user.lifeSituation].toLowerCase()}.
                  Compare the steady rhythm of your original path with the unexpected milestones of your alternate choice.
                </p>
              </div>

              {/* Right: Path Summaries */}
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-4 rounded-xl bg-[#13141B] border border-[#86BBD8]/25 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[#86BBD8] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#86BBD8]" />
                    <span>Your Original Path // Continuity</span>
                  </div>
                  <div className="text-[#AAA9A3] text-[11px] leading-relaxed">
                    Continued without divergence. Deepening existing institutional relationships and cultivating structural mastery.
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#13141B] border border-[#D9A66F]/25 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[#D9A66F] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D9A66F]" />
                    <span>
                      {activeBranch.shortLabel} // {activeBranch.chosenDecision?.title || 'Alternate Path'}
                    </span>
                  </div>
                  <div className="text-[#F3F0E9] text-[11px] leading-relaxed line-clamp-3">
                    {activeBranch.chosenDecision ? activeBranch.theme : `"${user.alternateDirection}"`}
                  </div>
                </div>
              </div>
            </div>

            {/* Crossroads Lineage */}
            <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#AAA9A3]">
              <div className="flex items-center gap-2">
                <GitFork className="w-4 h-4 text-[#D9A66F] shrink-0" />
                <span>
                  Origin Crossroads: <strong className="text-[#F3F0E9] font-medium font-mono">"{user.decisionPrompt}"</strong>
                </span>
              </div>

              {activeBranch.chosenDecision && (
                <div className="flex items-center gap-1.5 text-[#D9A66F] font-mono text-[11px] bg-[#D9A66F]/10 px-2.5 py-1 rounded-md border border-[#D9A66F]/20">
                  <Sparkles className="w-3.5 h-3.5 text-[#D9A66F]" />
                  <span>Branch Choice: <strong>"{activeBranch.chosenDecision.title}"</strong> (Age {activeBranch.branchCreationAge})</span>
                </div>
              )}
            </div>
          </div>

          {/* Branch Lineage & Navigation Bar */}
          <BranchLineageBar
            simulation={currentSim}
            onSelectBranch={handleSelectBranch}
            onOpenMap={() => setViewMode('map')}
            onOpenCompare={(b1, b2) => handleOpenCompare(b1, b2)}
            onInspectBranch={(b) => setInspectingBranch(b)}
          />

          {/* Parallel Timeline */}
          <div className="mb-16">
            <ParallelTimeline
              realityA={realityA}
              realityB={activeTimelineB}
              onSelectEvent={(evt) => setSelectedEvent(evt)}
              selectedEventId={selectedEvent?.id}
              onOpenSecondChoice={handleOpenSecondChoice}
              activeBranchLabel={activeBranch.name}
              activeBranchAccentColor={activeBranch.colorAccent}
            />
          </div>

          {/* Story View Jump CTA */}
          <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#AAA9A3]">
            <div>
              Prefer to read this life as a narrative story?
            </div>
            <button
              onClick={() => setViewMode('story')}
              className="text-[#D9A66F] hover:underline font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Read Chapter by Chapter →</span>
            </button>
          </div>
        </main>
      )}

      {/* Selected Event Detail Drawer */}
      <EventDetailDrawer
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onOpenSecondChoice={handleOpenSecondChoice}
      />

      {/* Second Choice Modal Dialog */}
      <SecondChoiceModal
        isOpen={!!secondChoiceEvent}
        event={secondChoiceEvent}
        onClose={() => setSecondChoiceEvent(null)}
        onConfirmBranch={handleConfirmBranch}
      />

      {/* Branch Detail Drawer */}
      <BranchDetailDrawer
        isOpen={!!inspectingBranch}
        branch={inspectingBranch}
        simulation={currentSim}
        onClose={() => setInspectingBranch(null)}
        onSelectBranch={(id) => {
          handleSelectBranch(id);
          setInspectingBranch(null);
          setViewMode('story');
        }}
        onCompareBranch={(id) => {
          handleOpenCompare(currentSim.activeBranchId, id);
          setInspectingBranch(null);
        }}
        onOpenSecondChoice={handleOpenSecondChoice}
      />

      {/* Archive Modal */}
      <ArchiveModal
        isOpen={isArchiveOpen}
        activeSimulationId={currentSim.id}
        onClose={() => setIsArchiveOpen(false)}
        onSelectSimulation={(sim) => {
          setCurrentSim(sim);
          saveSimulation(sim);
          onSimulationUpdate?.(sim);
          setViewMode('story');
        }}
        onNewSimulation={onNewSimulation}
      />
    </div>
  );
};
