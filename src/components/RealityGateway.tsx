import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowRight, ArrowLeft, Check, AlertCircle, Sparkles, BookOpen } from 'lucide-react';
import { OnboardingData, LifeSituation, StoryTone, StoryDetail, TimeHorizon } from '../engine/types';
import { loadOnboardingDraft, saveOnboardingDraft, clearOnboardingDraft } from '../utils/storage';

interface RealityGatewayProps {
  isOpen: boolean;
  onClose: () => void;
  onSimulationReady: (data: OnboardingData) => void;
}

const PRESET_DECISIONS = [
  'What if I moved to another city or country?',
  'What if I started my own independent project or business?',
  'What if I chose a creative or unconventional career path?',
  'What if I studied something completely different?',
  'What if I took an intentional sabbatical to travel?',
];

const SITUATION_OPTIONS: { id: LifeSituation; label: string; description: string }[] = [
  { id: 'studying', label: 'Studying', description: 'Academic pursuits, university, or completing degrees' },
  { id: 'working', label: 'Working', description: 'Employed within an organization or professional field' },
  { id: 'building_business', label: 'Building a business', description: 'Founding, operating, or scaling an independent venture' },
  { id: 'exploring_opportunities', label: 'Exploring opportunities', description: 'At a transitional crossroads between life chapters' },
  { id: 'taking_a_break', label: 'Taking a break', description: 'Reflective sabbatical, recovery, or personal reset' },
  { id: 'other', label: 'Something else', description: 'A unique or combined personal situation' },
];

const INTEREST_OPTIONS = [
  'Education',
  'Career',
  'Entrepreneurship',
  'Relationships',
  'Family',
  'Travel',
  'Creativity',
  'Financial independence',
  'Personal growth',
];

export const RealityGateway: React.FC<RealityGatewayProps> = ({
  isOpen,
  onClose,
  onSimulationReady,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);

  // Form State
  const [displayName, setDisplayName] = useState('');
  const [currentAge, setCurrentAge] = useState<string>('24');
  const [lifeSituation, setLifeSituation] = useState<LifeSituation>('working');
  const [customSituation, setCustomSituation] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [customInterests, setCustomInterests] = useState('');
  const [selectedPresetDecision, setSelectedPresetDecision] = useState<string>(PRESET_DECISIONS[0]);
  const [isCustomDecision, setIsCustomDecision] = useState(false);
  const [customDecisionText, setCustomDecisionText] = useState('');
  const [alternateDirection, setAlternateDirection] = useState('');

  // Story style preferences
  const [storyTone, setStoryTone] = useState<StoryTone>('balanced');
  const [storyDetail, setStoryDetail] = useState<StoryDetail>('detailed');
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>('20_years');

  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Load any draft on mount
  useEffect(() => {
    const draft = loadOnboardingDraft();
    if (draft) {
      if (draft.displayName) setDisplayName(draft.displayName);
      if (draft.currentAge) setCurrentAge(String(draft.currentAge));
      if (draft.lifeSituation) setLifeSituation(draft.lifeSituation);
      if (draft.customSituation) setCustomSituation(draft.customSituation);
      if (draft.interests) setSelectedInterests(draft.interests);
      if (draft.customInterests) setCustomInterests(draft.customInterests);
      if (draft.decisionPrompt) {
        if (PRESET_DECISIONS.includes(draft.decisionPrompt)) {
          setSelectedPresetDecision(draft.decisionPrompt);
          setIsCustomDecision(false);
        } else {
          setIsCustomDecision(true);
          setCustomDecisionText(draft.decisionPrompt);
        }
      }
      if (draft.alternateDirection) setAlternateDirection(draft.alternateDirection);
      if (draft.storyTone) setStoryTone(draft.storyTone);
      if (draft.storyDetail) setStoryDetail(draft.storyDetail);
      if (draft.timeHorizon) setTimeHorizon(draft.timeHorizon);
    }
  }, []);

  // Save draft on state changes
  useEffect(() => {
    const ageNum = parseInt(currentAge, 10);
    const activeDecision = isCustomDecision ? customDecisionText : selectedPresetDecision;
    saveOnboardingDraft({
      displayName,
      currentAge: isNaN(ageNum) ? 24 : ageNum,
      lifeSituation,
      customSituation,
      interests: selectedInterests,
      customInterests,
      decisionPrompt: activeDecision,
      alternateDirection,
      storyTone,
      storyDetail,
      timeHorizon,
    });
  }, [
    displayName,
    currentAge,
    lifeSituation,
    customSituation,
    selectedInterests,
    customInterests,
    selectedPresetDecision,
    isCustomDecision,
    customDecisionText,
    alternateDirection,
    storyTone,
    storyDetail,
    timeHorizon,
  ]);

  // Modal accessibility
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 100);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  const toggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const validateStep = (currentStep: number): boolean => {
    const stepErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!displayName.trim()) {
        stepErrors.displayName = 'Please enter a name or moniker.';
      }
      const ageNum = parseInt(currentAge, 10);
      if (isNaN(ageNum) || ageNum < 14 || ageNum > 100) {
        stepErrors.currentAge = 'Please enter an age between 14 and 100.';
      }
    } else if (currentStep === 2) {
      if (!lifeSituation) {
        stepErrors.lifeSituation = 'Please select your current situation.';
      }
      if (lifeSituation === 'other' && !customSituation.trim()) {
        stepErrors.customSituation = 'Please briefly describe your situation.';
      }
    } else if (currentStep === 4) {
      if (isCustomDecision && !customDecisionText.trim()) {
        stepErrors.decision = 'Please formulate the decision you wonder about.';
      }
    } else if (currentStep === 5) {
      if (!alternateDirection.trim() || alternateDirection.trim().length < 5) {
        stepErrors.alternateDirection = 'Please describe your alternate path with at least 5 characters.';
      }
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      if (step < 6) {
        setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4 | 5 | 6);
      } else {
        handleComplete();
      }
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4 | 5 | 6);
    }
  };

  const handleComplete = () => {
    const ageNum = parseInt(currentAge, 10);
    const activeDecision = isCustomDecision ? customDecisionText : selectedPresetDecision;

    const data: OnboardingData = {
      displayName: displayName.trim() || 'Traveler',
      currentAge: isNaN(ageNum) ? 24 : ageNum,
      lifeSituation,
      customSituation: lifeSituation === 'other' ? customSituation.trim() : undefined,
      interests: selectedInterests,
      customInterests: customInterests.trim() || undefined,
      decisionPrompt: activeDecision.trim(),
      alternateDirection: alternateDirection.trim(),
      storyTone,
      storyDetail,
      timeHorizon,
    };

    clearOnboardingDraft();
    onSimulationReady(data);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#080910]/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gateway-title"
    >
      <div
        ref={modalRef}
        className="relative w-full max-w-2xl bg-[#0D0E12] border border-[#303137] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="p-6 sm:p-8 pb-4 border-b border-[#303137] flex items-center justify-between gap-4 bg-[#17181D]/40">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono uppercase tracking-wider text-[#D9A66F] font-semibold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Your Story // Step {step} of 6
              </span>
            </div>
            <h2 id="gateway-title" className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9]">
              {step === 1 && 'About You'}
              {step === 2 && 'Your Life Today'}
              {step === 3 && 'What Matters to You'}
              {step === 4 && 'Your Turning Point'}
              {step === 5 && 'The Other Choice'}
              {step === 6 && 'Your Story Style'}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 text-[#AAA9A3] hover:text-[#F3F0E9] hover:bg-white/10 transition-colors focus:outline-none focus:ring-1 focus:ring-white/30 cursor-pointer"
            aria-label="Close story creator"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full bg-[#17181D] h-1 flex">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className={`flex-1 h-full transition-all duration-300 ${
                idx <= step ? 'bg-[#D9A66F]' : 'bg-transparent'
              }`}
            />
          ))}
        </div>

        {/* Step Content Form */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          {/* STEP 1: ABOUT YOU */}
          {step === 1 && (
            <div className="space-y-6">
              <p className="text-sm text-[#AAA9A3] leading-relaxed">
                Start with your current coordinates. You may use your real first name or a fictional moniker.
              </p>

              <div className="space-y-2">
                <label htmlFor="name-input" className="block text-xs font-mono uppercase tracking-wider text-[#AAA9A3]">
                  What should we call you?
                </label>
                <input
                  id="name-input"
                  type="text"
                  placeholder="e.g., Aarav, Maya, Traveler"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-[#17181D] border text-sm text-[#F3F0E9] placeholder-[#606075] focus:outline-none focus:ring-1 transition-colors ${
                    errors.displayName ? 'border-red-400 focus:ring-red-400' : 'border-[#303137] focus:border-[#D9A66F] focus:ring-[#D9A66F]'
                  }`}
                />
                {errors.displayName && (
                  <p className="text-xs text-red-400 flex items-center gap-1.5 mt-1 font-mono">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.displayName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="age-input" className="block text-xs font-mono uppercase tracking-wider text-[#AAA9A3]">
                  How old are you?
                </label>
                <input
                  id="age-input"
                  type="number"
                  min="14"
                  max="100"
                  placeholder="24"
                  value={currentAge}
                  onChange={(e) => setCurrentAge(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl bg-[#17181D] border text-sm text-[#F3F0E9] placeholder-[#606075] focus:outline-none focus:ring-1 transition-colors ${
                    errors.currentAge ? 'border-red-400 focus:ring-red-400' : 'border-[#303137] focus:border-[#D9A66F] focus:ring-[#D9A66F]'
                  }`}
                />
                {errors.currentAge && (
                  <p className="text-xs text-red-400 flex items-center gap-1.5 mt-1 font-mono">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.currentAge}
                  </p>
                )}
                <span className="text-[11px] text-[#606075] font-mono block">
                  Your story chapters will unfold outward chronologically from this anchor age.
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: YOUR LIFE TODAY */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-[#AAA9A3] leading-relaxed">
                What best describes your current circumstances right now?
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SITUATION_OPTIONS.map((opt) => {
                  const isSelected = lifeSituation === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLifeSituation(opt.id)}
                      className={`p-4 rounded-xl text-left border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#D9A66F] bg-[#17181D] ring-1 ring-[#D9A66F]'
                          : 'border-[#303137] bg-[#17181D]/40 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-heading font-bold ${isSelected ? 'text-[#D9A66F]' : 'text-[#F3F0E9]'}`}>
                          {opt.label}
                        </span>
                        {isSelected && <Check className="w-4 h-4 text-[#D9A66F]" />}
                      </div>
                      <p className="text-xs text-[#AAA9A3] leading-relaxed font-sans">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {lifeSituation === 'other' && (
                <div className="pt-2 space-y-2">
                  <label htmlFor="custom-situation" className="block text-xs font-mono uppercase text-[#AAA9A3]">
                    Describe your circumstances:
                  </label>
                  <input
                    id="custom-situation"
                    type="text"
                    value={customSituation}
                    onChange={(e) => setCustomSituation(e.target.value)}
                    placeholder="e.g., Transitioning from medicine to software design"
                    className="w-full px-4 py-3 rounded-xl bg-[#17181D] border border-[#303137] text-sm text-[#F3F0E9] focus:outline-none focus:border-[#D9A66F]"
                  />
                  {errors.customSituation && (
                    <p className="text-xs text-red-400 font-mono">{errors.customSituation}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: WHAT MATTERS TO YOU? (OPTIONAL / SKIPPABLE) */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#AAA9A3] leading-relaxed">
                  Select the themes that matter most in your life right now. (Optional)
                </p>
                <span className="text-[11px] font-mono text-[#606075]">Multiple choice</span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                {INTEREST_OPTIONS.map((interest) => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#D9A66F] text-[#0D0E12] font-bold shadow-[0_0_15px_rgba(217,166,111,0.25)]'
                          : 'bg-[#17181D] text-[#AAA9A3] hover:text-[#F3F0E9] border border-[#303137]'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 space-y-2">
                <label htmlFor="custom-interests" className="block text-xs font-mono uppercase text-[#606075]">
                  Any specific passion or focus? (Optional)
                </label>
                <input
                  id="custom-interests"
                  type="text"
                  value={customInterests}
                  onChange={(e) => setCustomInterests(e.target.value)}
                  placeholder="e.g., Electronic music production, regenerative agriculture, architecture"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#17181D] border border-[#303137] text-xs font-mono text-[#F3F0E9] focus:outline-none focus:border-[#D9A66F]"
                />
              </div>
            </div>
          )}

          {/* STEP 4: YOUR TURNING POINT */}
          {step === 4 && (
            <div className="space-y-4">
              <p className="text-sm text-[#AAA9A3] leading-relaxed">
                Is there a decision you sometimes wonder about? Formulate the question or pick a common scenario.
              </p>

              <div className="space-y-2">
                {PRESET_DECISIONS.map((preset) => {
                  const isSelected = !isCustomDecision && selectedPresetDecision === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setIsCustomDecision(false);
                        setSelectedPresetDecision(preset);
                      }}
                      className={`w-full p-3.5 rounded-xl text-left border text-xs font-mono transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-[#D9A66F] bg-[#17181D] text-[#F3F0E9] ring-1 ring-[#D9A66F]'
                          : 'border-[#303137] bg-[#17181D]/40 text-[#AAA9A3] hover:border-white/20'
                      }`}
                    >
                      <span>{preset}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#D9A66F] shrink-0" />}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsCustomDecision(true)}
                  className={`w-full p-3.5 rounded-xl text-left border text-xs font-mono transition-all cursor-pointer flex items-center justify-between ${
                    isCustomDecision
                      ? 'border-[#D9A66F] bg-[#17181D] text-[#F3F0E9] ring-1 ring-[#D9A66F]'
                      : 'border-[#303137] bg-[#17181D]/40 text-[#AAA9A3] hover:border-white/20'
                  }`}
                >
                  <span>Formulate my own turning-point question...</span>
                  {isCustomDecision && <Check className="w-4 h-4 text-[#D9A66F] shrink-0" />}
                </button>
              </div>

              {isCustomDecision && (
                <div className="pt-2 space-y-2">
                  <textarea
                    rows={2}
                    value={customDecisionText}
                    onChange={(e) => setCustomDecisionText(e.target.value)}
                    placeholder="e.g., What if I accepted the overseas design role instead of staying in my hometown?"
                    className="w-full px-4 py-3 rounded-xl bg-[#17181D] border border-[#303137] text-xs font-mono text-[#F3F0E9] focus:outline-none focus:border-[#D9A66F]"
                  />
                  {errors.decision && (
                    <p className="text-xs text-red-400 font-mono">{errors.decision}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 5: THE OTHER CHOICE */}
          {step === 5 && (
            <div className="space-y-4">
              <p className="text-sm text-[#AAA9A3] leading-relaxed">
                What would you have chosen differently? Describe the alternative path you want to explore.
              </p>

              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={alternateDirection}
                  onChange={(e) => setAlternateDirection(e.target.value)}
                  placeholder="e.g., Left my placement track to co-found a technology studio in Berlin building spatial audio tools."
                  className="w-full px-4 py-3 rounded-xl bg-[#17181D] border border-[#303137] text-sm text-[#F3F0E9] placeholder-[#606075] focus:outline-none focus:border-[#D9A66F] leading-relaxed"
                />
                {errors.alternateDirection && (
                  <p className="text-xs text-red-400 font-mono">{errors.alternateDirection}</p>
                )}
                <span className="text-[11px] text-[#606075] font-mono block">
                  Be as specific as you like. Your story will weave this commitment into distinct chapters.
                </span>
              </div>
            </div>
          )}

          {/* STEP 6: YOUR STORY STYLE */}
          {step === 6 && (
            <div className="space-y-6">
              <p className="text-sm text-[#AAA9A3] leading-relaxed">
                Choose how your story should feel and unfold over time.
              </p>

              {/* Tone Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#AAA9A3]">
                  Story Tone
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'balanced', label: 'Balanced', desc: 'Nuanced & authentic' },
                    { id: 'realistic', label: 'Realistic', desc: 'Grounded in trade-offs' },
                    { id: 'optimistic', label: 'Optimistic', desc: 'Breakthroughs & momentum' },
                    { id: 'cinematic', label: 'Cinematic', desc: 'Atmospheric & evocative' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStoryTone(t.id as StoryTone)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        storyTone === t.id
                          ? 'border-[#D9A66F] bg-[#17181D] text-[#D9A66F] ring-1 ring-[#D9A66F]'
                          : 'border-[#303137] bg-[#17181D]/40 text-[#AAA9A3]'
                      }`}
                    >
                      <div className="text-xs font-bold font-mono">{t.label}</div>
                      <div className="text-[10px] text-[#606075] mt-0.5">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Horizon Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#AAA9A3]">
                  Time Horizon
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: '5_years', label: '5 Years', desc: 'Immediate ripples' },
                    { id: '10_years', label: '10 Years', desc: 'Medium-term shift' },
                    { id: '20_years', label: '20 Years', desc: 'Compounding arc' },
                    { id: 'lifetime', label: 'Lifetime', desc: 'Panoramic vista' },
                  ].map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setTimeHorizon(h.id as TimeHorizon)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        timeHorizon === h.id
                          ? 'border-[#D9A66F] bg-[#17181D] text-[#D9A66F] ring-1 ring-[#D9A66F]'
                          : 'border-[#303137] bg-[#17181D]/40 text-[#AAA9A3]'
                      }`}
                    >
                      <div className="text-xs font-bold font-mono">{h.label}</div>
                      <div className="text-[10px] text-[#606075] mt-0.5">{h.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="p-6 sm:p-8 pt-4 pb-5 border-t border-[#303137] bg-[#17181D]/40 flex items-center justify-between gap-4 shrink-0">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={handlePrevStep}
                className="px-4 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider text-[#AAA9A3] hover:text-[#F3F0E9] bg-white/5 hover:bg-white/10 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {step === 3 && (
              <button
                type="button"
                onClick={() => setStep(4)}
                className="px-3 py-2 rounded-xl text-xs font-mono text-[#606075] hover:text-[#AAA9A3] transition-colors cursor-pointer"
              >
                Skip this step
              </button>
            )}

            <button
              type="button"
              onClick={handleNextStep}
              className="px-6 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider text-[#0D0E12] bg-[#D9A66F] hover:bg-[#e4b583] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(217,166,111,0.2)]"
            >
              <span>{step === 6 ? 'Create my story' : 'Continue'}</span>
              {step === 6 ? <Sparkles className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
