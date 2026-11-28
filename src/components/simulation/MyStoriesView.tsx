import React, { useState, useEffect } from 'react';
import { 
  SimulationResult 
} from '../../engine/types';
import { 
  loadArchive, 
  renameSimulationInArchive, 
  deleteSimulationFromArchive 
} from '../../utils/storage';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  Clock, 
  GitFork, 
  ArrowRight, 
  Compass, 
  MessageSquare, 
  ArrowLeft,
  Sparkles
} from 'lucide-react';

interface MyStoriesViewProps {
  activeSimulation: SimulationResult | null;
  onSelectStory: (simulation: SimulationResult) => void;
  onNewStory: () => void;
  onBackToHome: () => void;
  onStoryDeleted?: (deletedId: string, newActive: SimulationResult | null) => void;
}

export const MyStoriesView: React.FC<MyStoriesViewProps> = ({
  activeSimulation,
  onSelectStory,
  onNewStory,
  onBackToHome,
  onStoryDeleted,
}) => {
  const [stories, setStories] = useState<SimulationResult[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    setStories(loadArchive());
  }, []);

  const handleStartRename = (story: SimulationResult) => {
    setEditingId(story.id);
    setEditingTitle(story.title || `The Two Lives of ${story.user.displayName}`);
  };

  const handleSaveRename = (id: string) => {
    if (editingTitle.trim()) {
      const updated = renameSimulationInArchive(id, editingTitle.trim());
      setStories(updated);
    }
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const { archive: updated, activeSimulation: newActive } = deleteSimulationFromArchive(id);
    setStories(updated);
    setDeleteConfirmId(null);
    onStoryDeleted?.(id, newActive);
    if (activeSimulation?.id === id && newActive) {
      onSelectStory(newActive);
    }
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return 'Recently';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Recently';
    }
  };

  const activeUserName = activeSimulation?.user?.displayName || (stories[0]?.user?.displayName);

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F3F0E9] selection:bg-[#D9A66F]/30 selection:text-[#F3F0E9] font-body pb-24">
      {/* Top Application Bar */}
      <header className="sticky top-0 z-40 bg-[#0D0E12]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToHome}
              className="p-1.5 rounded-lg text-[#AAA9A3] hover:text-[#F3F0E9] hover:bg-white/5 transition-colors cursor-pointer"
              aria-label="Return to home page"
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

          <div className="flex items-center gap-3">
            <button
              onClick={onNewStory}
              className="px-4 py-2 rounded-xl text-xs font-mono font-bold text-[#0D0E12] bg-[#D9A66F] hover:bg-[#E5B582] transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Explore another life</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-12">
        {/* Welcome Greeting */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[#D9A66F] uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>My Stories</span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-[#F3F0E9]">
            {activeUserName ? `Welcome to your stories, ${activeUserName}` : 'Welcome to your stories'}
          </h1>

          <p className="text-sm sm:text-base text-[#AAA9A3] max-w-2xl leading-relaxed">
            Every story is an alternate life you've explored. Revisit past trajectories, reflect on turning points, or begin a new inquiry.
          </p>
        </div>

        {/* Continue Exploring Banner (if active story exists) */}
        {activeSimulation && (
          <section className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#17181D] via-[#14151B] to-[#17181D] border border-[#D9A66F]/30 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <span className="px-2.5 py-1 rounded bg-[#D9A66F]/15 text-[#D9A66F] font-bold tracking-wider uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Active Story in Progress
              </span>
              <span className="text-[#AAA9A3]">
                Anchor: Age {activeSimulation.user.currentAge}
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9]">
                {activeSimulation.title || `The Two Lives of ${activeSimulation.user.displayName}`}
              </h2>
              {activeSimulation.premise && (
                <p className="text-sm text-[#AAA9A3] italic line-clamp-2 max-w-3xl">
                  "{activeSimulation.premise}"
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-4 text-xs font-mono text-[#AAA9A3]">
                <span className="flex items-center gap-1">
                  <GitFork className="w-3.5 h-3.5 text-[#D9A66F]" />
                  {Object.keys(activeSimulation.branches || {}).length} alternate paths
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-[#86BBD8]" />
                  {activeSimulation.reflections?.length || 0} reflections
                </span>
              </div>

              <button
                onClick={() => onSelectStory(activeSimulation)}
                className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold text-[#0D0E12] bg-[#F3F0E9] hover:bg-white transition-colors flex items-center gap-2 cursor-pointer shadow-md"
              >
                <span>Continue Reading</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        )}

        {/* Saved Stories Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-[#F3F0E9] flex items-center gap-2">
              <span>All Saved Stories</span>
              <span className="text-xs font-mono font-normal text-[#AAA9A3] px-2 py-0.5 rounded-full bg-white/5">
                {stories.length}
              </span>
            </h2>
          </div>

          {stories.length === 0 ? (
            <div className="p-12 rounded-2xl bg-[#17181D]/50 border border-dashed border-white/10 text-center space-y-4">
              <Compass className="w-10 h-10 text-[#606075] mx-auto" />
              <div className="space-y-1">
                <h3 className="font-heading text-lg font-bold text-[#F3F0E9]">
                  No stories created yet
                </h3>
                <p className="text-xs sm:text-sm text-[#AAA9A3] max-w-md mx-auto leading-relaxed">
                  Every life contains choices not taken. What path have you always wondered about?
                </p>
              </div>
              <button
                onClick={onNewStory}
                className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold text-[#0D0E12] bg-[#D9A66F] hover:bg-[#E5B582] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create your first story</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {stories.map((story) => {
                const branchCount = Object.keys(story.branches || {}).length;
                const reflectionCount = story.reflections?.length || 0;
                const isEditing = editingId === story.id;

                return (
                  <div
                    key={story.id}
                    className="p-6 rounded-2xl bg-[#17181D] border border-white/10 hover:border-white/20 transition-all space-y-4 flex flex-col justify-between group"
                  >
                    <div className="space-y-3">
                      {/* Meta header */}
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="px-2 py-0.5 rounded bg-[#86BBD8]/10 text-[#86BBD8] border border-[#86BBD8]/20">
                          {story.user.displayName} • Age {story.user.currentAge}
                        </span>
                        <span className="text-[#AAA9A3] flex items-center gap-1 text-[11px]">
                          <Clock className="w-3 h-3" />
                          {formatDate(story.createdAt)}
                        </span>
                      </div>

                      {/* Story Title & Edit */}
                      <div>
                        {isEditing ? (
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              className="flex-1 px-3 py-1.5 text-sm rounded-lg bg-[#0D0E12] border border-[#D9A66F]/50 text-[#F3F0E9] focus:outline-none font-heading"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveRename(story.id);
                                if (e.key === 'Escape') setEditingId(null);
                              }}
                            />
                            <button
                              onClick={() => handleSaveRename(story.id)}
                              className="p-1.5 rounded bg-[#D9A66F]/20 text-[#D9A66F] hover:bg-[#D9A66F]/30 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-2">
                            <h3
                              onClick={() => onSelectStory(story)}
                              className="font-heading text-lg font-bold text-[#F3F0E9] group-hover:text-[#D9A66F] transition-colors cursor-pointer"
                            >
                              {story.title || `The Two Lives of ${story.user.displayName}`}
                            </h3>
                            <button
                              onClick={() => handleStartRename(story)}
                              className="opacity-0 group-hover:opacity-100 p-1 text-[#AAA9A3] hover:text-[#F3F0E9] transition-opacity cursor-pointer"
                              title="Rename story"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Snippet / Turning Point */}
                      <p className="text-xs text-[#AAA9A3] line-clamp-2 leading-relaxed">
                        Crossroads: "{story.user.decisionPrompt}"
                      </p>
                    </div>

                    {/* Bottom Actions & Stats */}
                    <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-[11px] font-mono text-[#AAA9A3]">
                        <span className="flex items-center gap-1">
                          <GitFork className="w-3 h-3 text-[#D9A66F]" />
                          {branchCount} {branchCount === 1 ? 'path' : 'paths'}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-[#86BBD8]" />
                          {reflectionCount} {reflectionCount === 1 ? 'note' : 'notes'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {deleteConfirmId === story.id ? (
                          <div className="flex items-center gap-1.5 animate-in fade-in">
                            <span className="text-[10px] text-amber-400 font-mono">Delete?</span>
                            <button
                              onClick={() => handleDelete(story.id)}
                              className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-bold hover:bg-red-500/30 cursor-pointer"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-0.5 rounded bg-white/5 text-[#AAA9A3] text-[10px] hover:text-[#F3F0E9] cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(story.id)}
                            className="p-1.5 rounded text-[#606075] hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
                            title="Delete story"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}

                        <button
                          onClick={() => onSelectStory(story)}
                          className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium text-[#F3F0E9] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowRight className="w-3 h-3 text-[#D9A66F]" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
