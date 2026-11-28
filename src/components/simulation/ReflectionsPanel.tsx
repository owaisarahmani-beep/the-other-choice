import React, { useState } from 'react';
import { SimulationResult, PersonalReflection, TimelineBranch } from '../../engine/types';
import { 
  PenTool, 
  Trash2, 
  Check, 
  Clock, 
  Sparkles, 
  BookMarked, 
  ChevronDown, 
  Compass, 
  MessageSquare, 
  Lock,
  Mail
} from 'lucide-react';

interface ReflectionsPanelProps {
  simulation: SimulationResult;
  activeBranch: TimelineBranch;
  onUpdateReflections: (reflections: PersonalReflection[]) => void;
  onClose?: () => void;
}

const REFLECTION_PROMPTS = [
  'A Letter to Your Past Self: What would you tell the version of yourself standing at the crossroads?',
  'What surprised you most about this path?',
  'What would you miss most about your original path?',
  'Which version of yourself feels more authentic here?',
  'What trade-offs are you most willing to accept in your real life?',
  'What is one insight you want to carry into your life today?',
  'How did the hardships in this story compare to the hardships you face now?',
];

export const ReflectionsPanel: React.FC<ReflectionsPanelProps> = ({
  simulation,
  activeBranch,
  onUpdateReflections,
  onClose,
}) => {
  const [selectedPrompt, setSelectedPrompt] = useState<string>(REFLECTION_PROMPTS[0]);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [content, setContent] = useState<string>('');
  const [isSavedNotice, setIsSavedNotice] = useState<boolean>(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const existingReflections: PersonalReflection[] = simulation.reflections || [];

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const promptText = isCustom ? customPrompt.trim() || 'Personal Reflection' : selectedPrompt;

    const newReflection: PersonalReflection = {
      id: `ref_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      branchId: activeBranch.id,
      branchLabel: activeBranch.name,
      promptQuestion: promptText,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    const updated = [newReflection, ...existingReflections];
    onUpdateReflections(updated);

    setContent('');
    setIsSavedNotice(true);
    setTimeout(() => setIsSavedNotice(false), 3000);
  };

  const handleDeleteReflection = (id: string) => {
    const updated = existingReflections.filter((r) => r.id !== id);
    onUpdateReflections(updated);
    setDeleteConfirmId(null);
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20 space-y-10">
      {/* Header */}
      <div className="border-b border-white/10 pb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#D9A66F]">
            <BookMarked className="w-4 h-4" />
            <span className="font-bold tracking-wider uppercase">Personal Journal</span>
            <span className="text-[#606075]">•</span>
            <span className="text-[#AAA9A3] flex items-center gap-1">
              <Lock className="w-3 h-3 text-[#AAA9A3]" />
              Private & Stored Locally
            </span>
          </div>

          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#F3F0E9] tracking-tight">
            Story Reflections
          </h2>

          <p className="text-xs sm:text-sm text-[#AAA9A3] leading-relaxed max-w-xl">
            Alternate lives are mirrors. Record what this journey revealed about your priorities, fears, and hopes.
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-mono text-[#AAA9A3] hover:text-[#F3F0E9] bg-white/5 hover:bg-white/10 transition-colors"
          >
            Back to Story
          </button>
        )}
      </div>

      {/* Write a New Reflection Card */}
      <div className="p-6 sm:p-7 rounded-2xl bg-[#13141B] border border-white/10 shadow-lg space-y-5">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#D9A66F] flex items-center gap-1.5">
            <PenTool className="w-3.5 h-3.5" />
            Write a New Reflection
          </span>

          <span className="px-2.5 py-1 rounded bg-[#D9A66F]/10 border border-[#D9A66F]/20 text-[11px] font-mono text-[#D9A66F] flex items-center gap-1">
            <Compass className="w-3 h-3" />
            Tag: {activeBranch.name}
          </span>
        </div>

        {/* Guided Prompt Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-mono text-[#AAA9A3]">
            Choose a guided reflection prompt:
          </label>

          <div className="relative">
            <select
              value={isCustom ? 'custom' : selectedPrompt}
              onChange={(e) => {
                if (e.target.value === 'custom') {
                  setIsCustom(true);
                } else {
                  setIsCustom(false);
                  setSelectedPrompt(e.target.value);
                }
              }}
              className="w-full appearance-none px-4 py-3 rounded-xl bg-[#0D0E12] border border-white/15 text-sm text-[#F3F0E9] focus:outline-none focus:border-[#D9A66F] transition-colors pr-10 cursor-pointer font-sans"
            >
              {REFLECTION_PROMPTS.map((prompt) => (
                <option key={prompt} value={prompt} className="bg-[#13141B] text-[#F3F0E9]">
                  {prompt}
                </option>
              ))}
              <option value="custom" className="bg-[#13141B] text-[#D9A66F]">
                + Write a custom prompt...
              </option>
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#AAA9A3] pointer-events-none" />
          </div>

          {isCustom && (
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="What question is on your mind?"
              className="w-full px-4 py-2.5 mt-2 rounded-xl bg-[#0D0E12] border border-[#D9A66F]/40 text-sm text-[#F3F0E9] focus:outline-none focus:border-[#D9A66F] transition-colors font-sans"
            />
          )}
        </div>

        {/* Note Textarea */}
        <form onSubmit={handleSaveReflection} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-mono text-[#AAA9A3]">
              Your thoughts:
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write freely. What resonated? What felt distant? What are you grateful for?"
              rows={4}
              className="w-full p-4 rounded-xl bg-[#0D0E12] border border-white/15 text-sm text-[#F3F0E9] placeholder-[#606075] focus:outline-none focus:border-[#D9A66F] transition-colors font-sans leading-relaxed resize-y"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="text-xs font-mono text-emerald-400">
              {isSavedNotice && (
                <span className="flex items-center gap-1.5 animate-in fade-in">
                  <Check className="w-3.5 h-3.5" />
                  Reflection saved to this story
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={!content.trim()}
              className="px-5 py-2.5 rounded-xl font-mono text-xs font-bold text-[#0D0E12] bg-[#D9A66F] hover:bg-[#E5B582] disabled:opacity-40 disabled:pointer-events-none transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Save Reflection</span>
            </button>
          </div>
        </form>
      </div>

      {/* List of Saved Reflections */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-bold text-[#F3F0E9] flex items-center gap-2">
            <span>Saved Reflections</span>
            <span className="text-xs font-mono font-normal text-[#AAA9A3] px-2 py-0.5 rounded-full bg-white/5">
              {existingReflections.length}
            </span>
          </h3>
        </div>

        {existingReflections.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#13141B]/50 border border-dashed border-white/10 text-center space-y-3">
            <MessageSquare className="w-8 h-8 text-[#606075] mx-auto" />
            <div className="text-sm font-medium text-[#AAA9A3]">
              No reflections recorded yet
            </div>
            <p className="text-xs text-[#606075] max-w-sm mx-auto leading-relaxed">
              Use the prompt above to capture how this alternate path resonated with your real life.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {existingReflections.map((ref) => {
              const isLetter = ref.promptQuestion?.includes('Letter');
              return (
                <div
                  key={ref.id}
                  className={`p-5 sm:p-6 rounded-2xl transition-all space-y-3 relative group ${
                    isLetter 
                      ? 'bg-gradient-to-br from-[#161722] to-[#12131A] border border-[#D9A66F]/30 shadow-md' 
                      : 'bg-[#13141B] border border-white/10 hover:border-white/20'
                  }`}
                >
                  {/* Meta Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-2">
                      {isLetter && (
                        <span className="px-2.5 py-0.5 rounded bg-[#D9A66F]/20 text-[#D9A66F] border border-[#D9A66F]/30 font-semibold flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          Letter to Past Self
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-[#D9A66F]/10 text-[#D9A66F] border border-[#D9A66F]/20 font-medium">
                        {ref.branchLabel}
                      </span>
                      <span className="text-[#606075]">•</span>
                      <span className="text-[#AAA9A3] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(ref.createdAt)}
                      </span>
                    </div>

                  {/* Delete Button */}
                  <div>
                    {deleteConfirmId === ref.id ? (
                      <div className="flex items-center gap-2 animate-in fade-in">
                        <span className="text-[11px] text-amber-400">Delete note?</span>
                        <button
                          onClick={() => handleDeleteReflection(ref.id)}
                          className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-bold hover:bg-red-500/30 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-0.5 rounded bg-white/5 text-[#AAA9A3] text-[11px] hover:text-[#F3F0E9] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(ref.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#606075] hover:text-red-400 transition-all cursor-pointer"
                        title="Delete this reflection"
                        aria-label="Delete reflection"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Question */}
                <div className="font-heading text-sm font-semibold text-[#D9A66F]">
                  "{ref.promptQuestion}"
                </div>

                {/* Content */}
                <div className="text-sm text-[#E2DFD8] leading-relaxed whitespace-pre-line font-sans">
                  {ref.content}
                </div>
              </div>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
};
