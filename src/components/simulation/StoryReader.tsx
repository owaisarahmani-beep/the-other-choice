import React, { useState } from 'react';
import { 
  SimulationResult, 
  LifeTimeline, 
  LifeEvent, 
  TimelineBranch,
  PersonalReflection
} from '../../engine/types';
import { 
  BookOpen, 
  GitFork, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  ArrowRight, 
  MessageSquare, 
  Clock, 
  CheckCircle2, 
  Compass,
  AlertCircle,
  Mail,
  Send,
  Trash2,
  Edit3,
  Check
} from 'lucide-react';

interface StoryReaderProps {
  simulation: SimulationResult;
  activeBranch: TimelineBranch;
  realityA: LifeTimeline;
  onOpenSecondChoice: (event: LifeEvent) => void;
  onSelectEvent: (event: LifeEvent) => void;
  onSwitchView: (view: 'timeline' | 'map' | 'reflections') => void;
  onOpenReflections: () => void;
  onUpdateReflections?: (reflections: PersonalReflection[]) => void;
}

export const StoryReader: React.FC<StoryReaderProps> = ({
  simulation,
  activeBranch,
  realityA,
  onOpenSecondChoice,
  onSelectEvent,
  onSwitchView,
  onOpenReflections,
  onUpdateReflections,
}) => {
  const { user } = simulation;
  const events = activeBranch.events;
  const [expandedBreakdowns, setExpandedBreakdowns] = useState<Record<string, boolean>>({
    [events[0]?.id || '']: true, // Expand chapter 1 by default
  });

  // State for "A Letter to Your Past Self"
  const existingLetter = (simulation.reflections || []).find(
    (r) => (r.branchId === activeBranch.id || !r.branchId) && r.promptQuestion?.includes('Letter')
  ) || (simulation.reflections || []).find((r) => r.promptQuestion?.includes('Letter'));

  const [letterDraft, setLetterDraft] = useState<string>(existingLetter ? existingLetter.content : '');
  const [isEditingLetter, setIsEditingLetter] = useState<boolean>(!existingLetter);
  const [letterSavedNotice, setLetterSavedNotice] = useState<boolean>(false);
  const [deleteConfirmLetter, setDeleteConfirmLetter] = useState<boolean>(false);

  const toggleBreakdown = (eventId: string) => {
    setExpandedBreakdowns((prev) => ({
      ...prev,
      [eventId]: !prev[eventId],
    }));
  };

  const handleSaveLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!letterDraft.trim() || !onUpdateReflections) return;

    const currentReflections = simulation.reflections || [];
    let updated: PersonalReflection[];

    if (existingLetter) {
      updated = currentReflections.map((r) =>
        r.id === existingLetter.id
          ? {
              ...r,
              content: letterDraft.trim(),
              createdAt: new Date().toISOString(),
              branchId: activeBranch.id,
              branchLabel: activeBranch.name,
            }
          : r
      );
    } else {
      const newLetter: PersonalReflection = {
        id: `letter_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        branchId: activeBranch.id,
        branchLabel: activeBranch.name,
        promptQuestion: 'A Letter to Your Past Self',
        content: letterDraft.trim(),
        createdAt: new Date().toISOString(),
      };
      updated = [newLetter, ...currentReflections];
    }

    onUpdateReflections(updated);
    setIsEditingLetter(false);
    setLetterSavedNotice(true);
    setTimeout(() => setLetterSavedNotice(false), 3000);
  };

  const handleDeleteLetter = () => {
    if (!existingLetter || !onUpdateReflections) return;
    const currentReflections = simulation.reflections || [];
    const updated = currentReflections.filter((r) => r.id !== existingLetter.id);
    onUpdateReflections(updated);
    setLetterDraft('');
    setIsEditingLetter(true);
    setDeleteConfirmLetter(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
      {/* Editorial Prologue & Story Premise */}
      <section className="mb-12 pb-10 border-b border-white/10 space-y-6">
        {/* Story Meta Badges */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-md bg-[#86BBD8]/10 text-[#86BBD8] border border-[#86BBD8]/25 font-semibold">
            Anchor: Age {user.currentAge}
          </span>
          <span className="text-[#606075]">•</span>
          <span className="text-[#AAA9A3]">
            {user.displayName}'s Alternate Life
          </span>
          <span className="text-[#606075]">•</span>
          <span className="px-2.5 py-1 rounded-md bg-[#D9A66F]/15 text-[#D9A66F] border border-[#D9A66F]/30 font-semibold flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            Currently exploring: {activeBranch.name}
          </span>
        </div>

        {/* Story Title & Anchor Premise */}
        <div className="space-y-4">
          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#F3F0E9] leading-tight">
            {simulation.title || `The Two Lives of ${user.displayName}`}
          </h1>

          {simulation.premise && (
            <div className="p-5 rounded-2xl bg-[#17181D] border border-white/10 text-base sm:text-lg italic text-[#F3F0E9]/90 font-serif leading-relaxed relative">
              <span className="text-[#D9A66F] font-bold text-2xl mr-1">“</span>
              {simulation.premise}
              <span className="text-[#D9A66F] font-bold text-2xl ml-1">”</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[#13141B] border border-[#86BBD8]/20 space-y-1">
              <div className="text-[#86BBD8] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#86BBD8]" />
                Your Original Path
              </div>
              <div className="text-[#AAA9A3] text-[11px] leading-relaxed">
                Stayed the course as someone {user.lifeSituation.toLowerCase().replace(/_/g, ' ')}. Cultivating established momentum and foundational stability.
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#13141B] border border-[#D9A66F]/20 space-y-1">
              <div className="text-[#D9A66F] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D9A66F]" />
                Your Alternate Path
              </div>
              <div className="text-[#F3F0E9] text-[11px] leading-relaxed line-clamp-2">
                "{user.alternateDirection}"
              </div>
            </div>
          </div>
        </div>

        {/* Story Quick Navigation / Jump to Reflections */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/5 text-xs font-mono">
          <div className="text-[#AAA9A3] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#D9A66F]" />
            <span>{events.length} Chapters in this narrative</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenReflections}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#F3F0E9] border border-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#D9A66F]" />
              <span>Record Reflection</span>
            </button>
            <button
              onClick={() => onSwitchView('timeline')}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#AAA9A3] hover:text-[#F3F0E9] transition-colors cursor-pointer"
            >
              Side-by-Side Timeline →
            </button>
          </div>
        </div>
      </section>

      {/* Chapters Narrative Sequence */}
      <div className="space-y-12">
        {events.map((event, index) => {
          const correspondingEventA = realityA.events[index] || realityA.events[realityA.events.length - 1];
          const isBreakdownOpen = !!expandedBreakdowns[event.id];
          const isDecisionPoint = !!event.branchDecisionPoint;

          return (
            <article
              key={event.id}
              className={`rounded-2xl border transition-all ${
                event.isMajor
                  ? 'bg-[#15161D] border-[#D9A66F]/40 shadow-[0_4px_25px_rgba(217,166,111,0.06)]'
                  : 'bg-[#13141B] border-white/10 hover:border-white/20'
              } p-6 sm:p-8 space-y-6 relative overflow-hidden`}
            >
              {/* Major Turning Point Indicator Stripe */}
              {event.isMajor && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D9A66F] to-transparent" />
              )}

              {/* Chapter Header */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="font-bold text-[#D9A66F] tracking-wider uppercase">
                      Chapter {event.chapterNumber || index + 1}
                    </span>
                    <span className="text-[#606075]">•</span>
                    <span className="text-[#86BBD8] font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Age {event.age}
                    </span>
                    <span className="text-[#606075]">•</span>
                    <span className="text-[#AAA9A3] capitalize">{event.category}</span>
                    {event.isMajor && (
                      <>
                        <span className="text-[#606075]">•</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-[#D9A66F]/20 text-[#D9A66F] border border-[#D9A66F]/30">
                          Major Turning Point
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9] tracking-tight pt-1">
                    {event.chapterTitle || event.title}
                  </h2>
                </div>

                {/* Inspect Details Button */}
                <button
                  onClick={() => onSelectEvent(event)}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono text-[#AAA9A3] hover:text-[#F3F0E9] bg-white/5 hover:bg-white/10 border border-white/5 transition-colors cursor-pointer"
                >
                  Full Chronicle
                </button>
              </div>

              {/* Rich Narrative Prose */}
              <div className="prose prose-invert max-w-none text-sm sm:text-base text-[#E2DFD8] leading-relaxed font-sans space-y-3">
                <p>{event.description}</p>
              </div>

              {/* Parallel Reality Reflection (Meanwhile, on your original path...) */}
              {correspondingEventA && (
                <div className="p-4 rounded-xl bg-[#0D0E12] border border-[#86BBD8]/20 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#86BBD8] font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#86BBD8]" />
                      Meanwhile, on your original path (Age {correspondingEventA.age}):
                    </span>
                    <span className="text-[11px] text-[#AAA9A3]">{correspondingEventA.category}</span>
                  </div>
                  <h3 className="font-heading text-sm font-semibold text-[#F3F0E9]">
                    {correspondingEventA.title}
                  </h3>
                  <p className="text-xs text-[#AAA9A3] leading-relaxed line-clamp-2">
                    {correspondingEventA.description}
                  </p>
                </div>
              )}

              {/* Structured Reflection Breakdown (Expandable Accordion) */}
              <div className="border-t border-white/10 pt-4">
                <button
                  onClick={() => toggleBreakdown(event.id)}
                  className="w-full flex items-center justify-between py-2 text-xs font-mono uppercase tracking-wider text-[#AAA9A3] hover:text-[#F3F0E9] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#D9A66F]" />
                    <span>Story Breakdown & Trade-Offs</span>
                  </span>
                  <span className="flex items-center gap-1 text-[11px]">
                    {isBreakdownOpen ? (
                      <>
                        <span>Hide insights</span>
                        <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        <span>Explore insights</span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </span>
                </button>

                {isBreakdownOpen && (
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs animate-in fade-in duration-200">
                    {/* What Happened */}
                    <div className="p-3.5 rounded-xl bg-[#17181D] border border-white/5 space-y-1">
                      <span className="text-[#D9A66F] font-mono font-bold uppercase tracking-wider text-[11px]">
                        What happened
                      </span>
                      <p className="text-[#E2DFD8] leading-relaxed">
                        {event.whatHappened || event.title}
                      </p>
                    </div>

                    {/* Why It Mattered */}
                    <div className="p-3.5 rounded-xl bg-[#17181D] border border-white/5 space-y-1">
                      <span className="text-[#86BBD8] font-mono font-bold uppercase tracking-wider text-[11px]">
                        Why it mattered
                      </span>
                      <p className="text-[#E2DFD8] leading-relaxed">
                        {event.whyItMattered || 'Marked a definitive pivot in daily priorities and self-identity.'}
                      </p>
                    </div>

                    {/* What Changed */}
                    <div className="p-3.5 rounded-xl bg-[#17181D] border border-white/5 space-y-1">
                      <span className="text-[#F3F0E9] font-mono font-bold uppercase tracking-wider text-[11px]">
                        What changed
                      </span>
                      <p className="text-[#AAA9A3] leading-relaxed">
                        {event.whatChanged || 'New habits replaced familiar routines, altering the circle of peers.'}
                      </p>
                    </div>

                    {/* Opportunities & Challenges */}
                    <div className="p-3.5 rounded-xl bg-[#17181D] border border-white/5 space-y-2">
                      <div className="space-y-1">
                        <span className="text-emerald-400 font-mono font-bold uppercase tracking-wider text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          New Opportunities
                        </span>
                        <p className="text-[#AAA9A3] text-[11px] leading-relaxed">
                          {event.opportunities || 'Greater creative ownership and exposure to unexpected mentors.'}
                        </p>
                      </div>

                      <div className="space-y-1 pt-1 border-t border-white/5">
                        <span className="text-amber-400 font-mono font-bold uppercase tracking-wider text-[11px] flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          Hidden Challenges
                        </span>
                        <p className="text-[#AAA9A3] text-[11px] leading-relaxed">
                          {event.challenges || 'Heightened uncertainty and the need to rebuild security from scratch.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Story Branching: Choose what happens next */}
              {isDecisionPoint && event.branchDecisionPoint && (
                <div className="mt-6 p-5 sm:p-6 rounded-xl bg-gradient-to-br from-[#1A1820] to-[#14141E] border border-[#D9A66F]/40 shadow-lg space-y-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#D9A66F]">
                    <GitFork className="w-4 h-4 text-[#D9A66F]" />
                    <span className="font-bold tracking-wider uppercase">
                      A New Crossroads Has Arrived (Age {event.age})
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-heading text-lg font-bold text-[#F3F0E9]">
                      Choose what happens next
                    </h3>
                    <p className="text-xs text-[#AAA9A3] leading-relaxed">
                      "{event.branchDecisionPoint.promptQuestion}"
                    </p>
                  </div>

                  {/* The 3 Options Preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {event.branchDecisionPoint.options.map((opt) => (
                      <div
                        key={opt.id}
                        className="p-3 rounded-lg bg-[#0D0E12] border border-white/10 space-y-1"
                      >
                        <div className="text-xs font-bold text-[#D9A66F]">{opt.title}</div>
                        <div className="text-[11px] text-[#AAA9A3] leading-snug line-clamp-2">
                          {opt.description}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => onOpenSecondChoice(event)}
                      className="px-4 py-2 rounded-lg text-xs font-mono font-bold text-[#0D0E12] bg-[#D9A66F] hover:bg-[#E5B582] transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <span>Choose what happens next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Editorial Story Ending: A Letter to Your Past Self */}
      <section className="mt-14 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[#161722] via-[#13141B] to-[#101117] border border-[#D9A66F]/30 shadow-xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2 text-xs font-mono text-[#D9A66F]">
              <Mail className="w-4 h-4 text-[#D9A66F]" />
              <span className="font-bold uppercase tracking-wider">Editorial Ending</span>
              <span className="text-[#606075]">•</span>
              <span className="text-[#AAA9A3]">Private & Stored Locally</span>
            </div>
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9] tracking-tight">
              A Letter to Your Past Self
            </h3>
            <p className="text-xs sm:text-sm text-[#AAA9A3] leading-relaxed">
              If you could send a message to the version of yourself standing at this turning point (Age {user.currentAge}), what would you tell them?
            </p>
          </div>

          {existingLetter && !isEditingLetter && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsEditingLetter(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-mono text-[#AAA9A3] hover:text-[#F3F0E9] bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Letter</span>
              </button>

              {deleteConfirmLetter ? (
                <div className="flex items-center gap-1.5 animate-in fade-in">
                  <span className="text-[11px] text-amber-400 font-mono">Delete?</span>
                  <button
                    onClick={handleDeleteLetter}
                    className="px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs font-mono font-bold hover:bg-red-500/30 cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setDeleteConfirmLetter(false)}
                    className="px-2 py-1 rounded bg-white/5 text-[#AAA9A3] text-xs font-mono hover:text-[#F3F0E9] cursor-pointer"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setDeleteConfirmLetter(true)}
                  className="p-1.5 rounded-lg text-[#606075] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                  title="Delete letter"
                  aria-label="Delete letter"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {existingLetter && !isEditingLetter ? (
          /* Render Saved Letter */
          <div className="p-6 rounded-xl bg-[#0D0E12] border border-[#D9A66F]/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#D9A66F] font-semibold flex items-center gap-1.5">
                <Compass className="w-3 h-3" />
                Addressed to: {user.displayName} at Age {user.currentAge}
              </span>
              <span className="text-[#AAA9A3] flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Written for {existingLetter.branchLabel || activeBranch.name}
              </span>
            </div>

            <div className="text-sm sm:text-base text-[#F3F0E9] leading-relaxed whitespace-pre-line font-sans border-l-2 border-[#D9A66F]/50 pl-4 py-1 italic">
              "{existingLetter.content}"
            </div>
          </div>
        ) : (
          /* Write / Edit Letter Form */
          <form onSubmit={handleSaveLetter} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-mono text-[#AAA9A3]">
                Your letter to yourself at age {user.currentAge}:
              </label>
              <textarea
                value={letterDraft}
                onChange={(e) => setLetterDraft(e.target.value)}
                placeholder="Dear younger self, standing at this crossroads... Don't fear the uncertainty. What mattered most wasn't avoiding every mistake, but living with conviction..."
                rows={4}
                className="w-full p-4 rounded-xl bg-[#0D0E12] border border-white/15 text-sm text-[#F3F0E9] placeholder-[#606075] focus:outline-none focus:border-[#D9A66F] transition-colors font-sans leading-relaxed resize-y"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="text-xs font-mono text-emerald-400">
                {letterSavedNotice && (
                  <span className="flex items-center gap-1.5 animate-in fade-in">
                    <Check className="w-3.5 h-3.5" />
                    Letter saved to this story & branch
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {existingLetter && (
                  <button
                    type="button"
                    onClick={() => {
                      setLetterDraft(existingLetter.content);
                      setIsEditingLetter(false);
                    }}
                    className="px-4 py-2 rounded-xl font-mono text-xs text-[#AAA9A3] hover:text-[#F3F0E9] bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!letterDraft.trim()}
                  className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold text-[#0D0E12] bg-[#D9A66F] hover:bg-[#E5B582] disabled:opacity-40 disabled:pointer-events-none transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Save Letter to Past Self</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* Epilogue Actions */}
      <section className="mt-16 p-8 rounded-2xl bg-[#17181D] border border-white/10 text-center space-y-4">
        <h3 className="font-heading text-2xl font-bold text-[#F3F0E9]">
          You have reached the horizon of this story
        </h3>
        <p className="text-sm text-[#AAA9A3] max-w-xl mx-auto leading-relaxed">
          How did this alternate life feel? Did it bring a sense of relief, curiosity, or a deeper appreciation for your current circumstances?
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={onOpenReflections}
            className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold text-[#0D0E12] bg-[#F3F0E9] hover:bg-white transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <MessageSquare className="w-4 h-4 text-[#D9A66F]" />
            <span>Write a Personal Reflection</span>
          </button>

          <button
            onClick={() => onSwitchView('timeline')}
            className="px-4 py-2.5 rounded-xl font-mono text-xs text-[#F3F0E9] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          >
            View Parallel Ledger
          </button>

          <button
            onClick={() => onSwitchView('map')}
            className="px-4 py-2.5 rounded-xl font-mono text-xs text-[#F3F0E9] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          >
            Explore Branch Map
          </button>
        </div>
      </section>
    </div>
  );
};
