import { 
  OnboardingData, 
  SimulationResult, 
  LifeTimeline, 
  LifeEvent, 
  LifeSituation 
} from './types';
import { createRootBranch } from './branchEngine';

/**
 * Human-readable situation labels
 */
export const SITUATION_LABELS: Record<LifeSituation, string> = {
  studying: 'Completing studies / Academic pursuits',
  working: 'Employed / Corporate & professional path',
  building_business: 'Building an enterprise / Founder',
  exploring_opportunities: 'Exploring opportunities & crossroads',
  taking_a_break: 'Taking a reflective sabbatical / In transition',
  other: 'Personal custom situation',
};

export type StoryArchetype = 
  | 'comfort_zone'
  | 'student_academia' 
  | 'relocation_abroad' 
  | 'entrepreneurship' 
  | 'creative_calling' 
  | 'career_pivot';

/**
 * Detects the core thematic archetype based on user situation, prompts, and interests.
 */
export function detectStoryArchetype(data: OnboardingData): StoryArchetype {
  const promptAndDirection = [
    data.decisionPrompt || '',
    data.alternateDirection || '',
    data.customSituation || '',
  ].join(' ').toLowerCase();

  // 0. Comfort Zone / Safe Harbor / Staying Put / Declining Disruption
  const isComfortIntent = 
    promptAndDirection.includes('comfort zone') ||
    promptAndDirection.includes('comfortable zone') ||
    promptAndDirection.includes('comfort-zone') ||
    promptAndDirection.includes("don't go anywhere") ||
    promptAndDirection.includes("didn't go anywhere") ||
    promptAndDirection.includes("doesn't leave") ||
    promptAndDirection.includes("don't leave") ||
    promptAndDirection.includes("didn't leave") ||
    promptAndDirection.includes("stay safe") ||
    promptAndDirection.includes("stay home") ||
    promptAndDirection.includes("stay put") ||
    promptAndDirection.includes("play it safe") ||
    promptAndDirection.includes("played it safe") ||
    promptAndDirection.includes("playing it safe") ||
    promptAndDirection.includes("no risk") ||
    promptAndDirection.includes("avoid risk") ||
    promptAndDirection.includes("familiar surroundings");

  if (isComfortIntent) {
    return 'comfort_zone';
  }

  // 1. Student / Higher Education vs Industry
  if (
    promptAndDirection.includes('phd') || 
    promptAndDirection.includes('doctorate') || 
    promptAndDirection.includes('grad school') || 
    promptAndDirection.includes('graduate school') || 
    promptAndDirection.includes('higher education') || 
    promptAndDirection.includes('research lab') ||
    promptAndDirection.includes('fellowship') ||
    promptAndDirection.includes('professorship') ||
    promptAndDirection.includes('academia') ||
    promptAndDirection.includes('master') ||
    promptAndDirection.includes('university') ||
    promptAndDirection.includes('college') ||
    data.lifeSituation === 'studying'
  ) {
    return 'student_academia';
  }

  // 2. International Relocation / Moving Abroad
  if (
    promptAndDirection.includes('abroad') || 
    promptAndDirection.includes('move to') || 
    promptAndDirection.includes('relocat') || 
    promptAndDirection.includes('foreign') || 
    promptAndDirection.includes('overseas') || 
    promptAndDirection.includes('another country') || 
    promptAndDirection.includes('immigrat') || 
    promptAndDirection.includes('visa') || 
    promptAndDirection.includes('tokyo') || 
    promptAndDirection.includes('paris') || 
    promptAndDirection.includes('london') || 
    promptAndDirection.includes('berlin') || 
    promptAndDirection.includes('singapore') ||
    promptAndDirection.includes('new york') ||
    promptAndDirection.includes('san francisco') ||
    promptAndDirection.includes('kyoto') ||
    promptAndDirection.includes('expat')
  ) {
    return 'relocation_abroad';
  }

  // 3. Creative Calling / Art, Writing, Music, Studio
  if (
    /\b(novel|novels|book|books|write|writer|writing|music|musician|album|compose|composer|art|arts|artistic|artwork|paint|painter|painting|studio|author|authoring|film|filmmaker|filmmaking|illustration|illustrator|poetry|poet)\b/i.test(promptAndDirection)
  ) {
    return 'creative_calling';
  }

  // 4. Entrepreneurship / Bootstrapping vs Corporate Job
  if (
    promptAndDirection.includes('startup') || 
    promptAndDirection.includes('bootstrap') || 
    promptAndDirection.includes('found a company') || 
    promptAndDirection.includes('founder') || 
    promptAndDirection.includes('venture') || 
    promptAndDirection.includes('business') || 
    promptAndDirection.includes('enterprise') || 
    promptAndDirection.includes('own firm') || 
    promptAndDirection.includes('own company') ||
    data.lifeSituation === 'building_business'
  ) {
    return 'entrepreneurship';
  }

  return 'career_pivot';
}

/**
 * Generates an aligned pair of fictional parallel life stories
 * with distinctive narrative arcs, rich prose, and structured insights.
 * 100% local, deterministic, and private.
 */
export function generateSimulation(data: OnboardingData): SimulationResult {
  const { 
    displayName, 
    currentAge, 
    lifeSituation, 
    decisionPrompt, 
    alternateDirection,
    timeHorizon = '20_years',
    storyTone = 'balanced',
    storyDetail: _storyDetail = 'detailed',
    interests = []
  } = data;
  
  const name = displayName.trim() || 'Traveler';
  const age = Math.max(14, Math.min(100, Math.round(currentAge)));
  const situationLabel = (SITUATION_LABELS[lifeSituation] || 'exploring personal circumstances').toLowerCase();
  
  // Calculate synchronized age milestone intervals based on user's chosen time horizon
  let milestoneAges: number[];
  if (timeHorizon === '5_years') {
    milestoneAges = [age, age + 1, age + 2, age + 3, age + 4, age + 5];
  } else if (timeHorizon === '10_years') {
    milestoneAges = [age, age + 2, age + 4, age + 6, age + 8, age + 10];
  } else if (timeHorizon === 'lifetime') {
    milestoneAges = [age, age + 3, age + 8, age + 18, age + 30, Math.min(88, age + 45)];
  } else {
    // Default: 20 years
    milestoneAges = [age, age + 2, age + 5, age + 9, age + 15, age + 22];
  }

  const archetype = detectStoryArchetype(data);

  // Tone modifiers
  const toneNote = storyTone === 'realistic' 
    ? ' With grounded pragmatism and measured trade-offs, every step demands patience and operational discipline.'
    : storyTone === 'optimistic'
    ? ' Propelled by high conviction and serendipitous momentum, unexpected doors begin to swing open.'
    : storyTone === 'cinematic'
    ? ' Every threshold carries profound emotional stakes and defining character transformation.'
    : '';

  // Generate archetype-specific narrative chapters
  const { realityAEvents, realityBEvents, themeA, themeB } = buildArchetypeNarrative({
    archetype,
    name,
    age,
    milestoneAges,
    decisionPrompt,
    alternateDirection,
    toneNote,
    situationLabel,
    interests,
  });

  const timelineA: LifeTimeline = {
    id: `timeline-reality-a-${Date.now()}`,
    realityId: 'reality-a',
    name: 'Your original path',
    theme: themeA,
    colorAccent: '#86BBD8',
    events: realityAEvents,
    overallMetrics: {
      fulfillment: 77,
      stability: 91,
      novelty: 49,
      connection: 83,
    },
  };

  const timelineB: LifeTimeline = {
    id: `timeline-reality-b-${Date.now()}`,
    realityId: 'reality-b',
    name: 'Your alternate path',
    theme: themeB,
    colorAccent: '#D9A66F',
    events: realityBEvents,
    overallMetrics: {
      fulfillment: 87,
      stability: 63,
      novelty: 89,
      connection: 78,
    },
  };

  const rootBranch = createRootBranch(timelineB, data);
  timelineB.events = rootBranch.events;

  const premise = `At age ${age}, you weighed continuing as someone ${situationLabel} against stepping into "${alternateDirection}". This is the story of how two diverging paths shaped your work, relationships, and sense of purpose over time.`;

  return {
    id: `sim-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    title: `The Two Lives of ${name}`,
    premise,
    user: data,
    realityA: timelineA,
    realityB: timelineB,
    branches: {
      [rootBranch.id]: rootBranch,
    },
    activeBranchId: rootBranch.id,
    reflections: [],
    createdAt: new Date().toISOString(),
    version: '3.0.0',
    disclaimer: 'This story is an imaginative personal thought experiment. It is not an algorithmic prediction of real life.',
  };
}

interface NarrativeContext {
  archetype: StoryArchetype;
  name: string;
  age: number;
  milestoneAges: number[];
  decisionPrompt: string;
  alternateDirection: string;
  toneNote: string;
  situationLabel: string;
  interests: string[];
}

/**
 * Builds rich, archetype-tailored narrative arcs for both paths across all 6 chapters.
 */
function buildArchetypeNarrative(ctx: NarrativeContext): {
  realityAEvents: LifeEvent[];
  realityBEvents: LifeEvent[];
  themeA: string;
  themeB: string;
} {
  switch (ctx.archetype) {
    case 'comfort_zone':
      return buildComfortZoneArc(ctx);
    case 'student_academia':
      return buildStudentAcademiaArc(ctx);
    case 'relocation_abroad':
      return buildRelocationArc(ctx);
    case 'entrepreneurship':
      return buildEntrepreneurshipArc(ctx);
    case 'creative_calling':
      return buildCreativeCallingArc(ctx);
    case 'career_pivot':
    default:
      return buildCareerPivotArc(ctx);
  }
}

// ============================================================================
// ARCHETYPE 0: COMFORT ZONE / SANCTUARY OF THE FAMILIAR
// ============================================================================
function buildComfortZoneArc(ctx: NarrativeContext) {
  const { name, age, milestoneAges, decisionPrompt, alternateDirection, toneNote } = ctx;
  const aEvents: LifeEvent[] = [];
  const bEvents: LifeEvent[] = [];

  // Chapter 1: The Crossroads (Origin)
  aEvents.push({
    id: `evt-a-${age}-origin`,
    title: 'The Ambitious Leap Beyond Safety',
    age: milestoneAges[0],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Ambitious Departure',
    description: `At age ${age}, ${name} confronted "${decisionPrompt}" and pushed beyond familiar safety. You entered demanding environments, took on competitive stakes, and traded predictable calm for relentless personal ambition.${toneNote}`,
    whatHappened: `You pushed past hesitation and stepped out of your comfort zone, embracing competitive pressure and steep expectations.`,
    whyItMattered: `Marked the moment you chose personal striving and rapid career acceleration over peaceful familiarity.`,
    whatChanged: `Your schedule filled with demanding deadlines, competitive performance metrics, and high cognitive load.`,
    opportunities: `Rapid external recognition, higher income potential, and early professional hardening.`,
    challenges: `Acute daily stress, loss of leisure time, and exhaustion from constantly proving your worth.`,
    parallelReflection: `In your alternate path, you declined the frantic race to remain safe, grounded, and protected in your comfort zone.`,
    metrics: { fulfillment: 72, stability: 70, novelty: 82, connection: 64 },
  });

  bEvents.push({
    id: `evt-b-${age}-divergence`,
    title: 'The Sanctuary of the Familiar',
    age: milestoneAges[0],
    category: 'origin',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Familiar Sanctuary',
    description: `At age ${age}, ${name} evaluated "${decisionPrompt}", but made a conscious, deliberate choice: "${alternateDirection}". Refusing the exhausting pressure to throw your life into turmoil, you chose to stay right where you felt grounded, secure, and surrounded by familiar comfort.${toneNote}`,
    whatHappened: `You decided not to leave your comfort zone, prioritizing inner peace, familiar routines, and emotional well-being.`,
    whyItMattered: `You rejected the societal myth that every life must be a relentless, burnout-inducing climb up the ladder.`,
    whatChanged: `You protected your mental health and daily calm; your evenings remained your own, free from frantic competition.`,
    opportunities: `Grounded emotional stability, low daily anxiety, deep local friendships, and time for personal peace.`,
    challenges: `The quiet, occasional curiosity about what might have happened if you had thrown yourself into the fire.`,
    parallelReflection: `In your original path, you pushed yourself into high-stakes competition, trading peaceful evenings for corporate velocity.`,
    metrics: { fulfillment: 78, stability: 95, novelty: 38, connection: 86 },
  });

  // Chapter 2: The Early Crucible
  aEvents.push({
    id: `evt-a-${milestoneAges[1]}-compound`,
    title: 'The Relentless High-Pressure Cadence',
    age: milestoneAges[1],
    category: 'career',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Competitive Cadence',
    description: `At age ${milestoneAges[1]}, the decision to leave your comfort zone yields substantial career momentum for ${name}. Yet the relentless pace demands early mornings, late nights, and the constant threat of burnout.${toneNote}`,
    whatHappened: `You achieved meaningful promotions by out-working peers in a demanding competitive environment.`,
    whyItMattered: `Proved you could survive outside your comfort zone, but revealed the heavy personal toll of relentless striving.`,
    whatChanged: `Work eclipsed personal hobbies; your conversations centered around deliverables, KPIs, and corporate strategy.`,
    opportunities: `Rapid compensation growth, institutional influence, and professional prestige.`,
    challenges: `Chronic mental fatigue and drifting away from old friends who live at a gentler pace.`,
    parallelReflection: `In your alternate path, you are enjoying relaxed weekend mornings and peaceful dinners with loved ones.`,
    metrics: { fulfillment: 74, stability: 76, novelty: 80, connection: 60 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[1]}-crucible`,
    title: 'The Gentle Rhythm of Contentment',
    age: milestoneAges[1],
    category: 'relationship',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Gentle Cadence',
    description: `At age ${milestoneAges[1]}, life settles into a dependable, peaceful cadence for ${name}. While ambitious acquaintances battle anxiety and sleep deprivation, you enjoy deep sleep, local neighborhood rituals, and genuine presence for family and friends.${toneNote}`,
    whatHappened: `Your daily routine solidified into an island of calm, free from corporate panic and volatile upheaval.`,
    whyItMattered: `Protected your nervous system and emotional health while others weathered brutal early-career burnout.`,
    whatChanged: `You decoupled your self-worth from external prestige, finding fulfillment in everyday contentment and quiet joy.`,
    opportunities: `Uncompromised physical health, deep lifelong relationships, and freedom from performance anxiety.`,
    challenges: `Witnessing former classmates post glamorous career promotions on social media and fighting subtle FOMO.`,
    parallelReflection: `In your original path, you are working late at the office, trading health and free time for corporate status.`,
    metrics: { fulfillment: 80, stability: 96, novelty: 40, connection: 90 },
  });

  // Chapter 3: The Mid-Course Crossroads
  aEvents.push({
    id: `evt-a-${milestoneAges[2]}-prominence`,
    title: 'Executive Demands & The Golden Handcuffs',
    age: milestoneAges[2],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Executive Crucible',
    description: `At age ${milestoneAges[2]}, ${name} reaches senior status. You command significant authority, but the demands on your calendar leave little room for quiet reflection or spontaneous joy.${toneNote}`,
    whatHappened: `You achieved the senior title you strived for, but discovered that higher status simply brought heavier burdens.`,
    whyItMattered: `Brought financial abundance, but locked you into high-overhead commitments that prevent stepping away.`,
    whatChanged: `Personal autonomy became strictly subordinate to board meetings, client crises, and organizational politics.`,
    opportunities: `Significant financial compensation, executive perks, and broad commercial impact.`,
    challenges: `Wistfully reminiscing about the simple, stress-free days before ambition took the wheel.`,
    parallelReflection: `In your alternate path, you enjoy unburdened evenings in your peaceful haven, answering to no corporate master.`,
    metrics: { fulfillment: 75, stability: 82, novelty: 75, connection: 62 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[2]}-deepening`,
    title: 'The Temptation of the Leap Declined',
    age: milestoneAges[2],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Reaffirmed Sanctuary',
    description: `At age ${milestoneAges[2]}, an external opportunity attempts to tempt ${name} into a stressful, disruptive role with the promise of prestige. After careful soul-searching, you intentionally choose to protect your peaceful sanctuary and say no.${toneNote}`,
    whatHappened: `You received an offer to leave your comfort zone, but consciously chose to protect your serenity and health.`,
    whyItMattered: `Confirmed that staying in your comfort zone was an intentional philosophical commitment, not a lack of capability.`,
    whatChanged: `You eliminated lingering insecurity about your path; peace of mind became your non-negotiable priority.`,
    opportunities: `Unbroken emotional equilibrium, time for enriching local hobbies, and deep marital/familial harmony.`,
    challenges: `Explaining to ambitious peers why you turned down prestige in favor of everyday tranquility.`,
    parallelReflection: `In your original path, you accepted the grueling promotion and now manage endless high-stakes crises.`,
    metrics: { fulfillment: 84, stability: 96, novelty: 42, connection: 92 },
  });

  // Chapter 4: The Settled Anchor
  aEvents.push({
    id: `evt-a-${milestoneAges[3]}-shift`,
    title: 'Corporate Restructuring & Legacy Cost',
    age: milestoneAges[3],
    category: 'crisis',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Strenuous Reorganization',
    description: `At age ${milestoneAges[3]}, industry turbulence forces ${name} to manage painful corporate restructurings, navigating layoffs and boardroom tension while defending your department's survival.${toneNote}`,
    whatHappened: `You carried the heavy burden of organizational leadership through volatile economic headwinds.`,
    whyItMattered: `Tested your diplomatic and crisis-management skills in a ruthless commercial climate.`,
    whatChanged: `Stress followed you home every evening; sleep became fragmented and health required medical monitoring.`,
    opportunities: `Proving elite executive resilience under planetary economic pressure.`,
    challenges: `Chronic stress and mourning the loss of the carefree personal life you once possessed.`,
    parallelReflection: `In your alternate path, your life is shielded from corporate volatility in an enduring island of calm.`,
    metrics: { fulfillment: 70, stability: 78, novelty: 65, connection: 66 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[3]}-reinvention`,
    title: 'The Unshaken Island of Calm',
    age: milestoneAges[3],
    category: 'relationship',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Unshaken Hearth',
    description: `At age ${milestoneAges[3]}, while the outside world staggers from economic volatility and burnout epidemics, ${name}'s life remains an unshakeable haven of warmth and comfort. Your home is a peaceful sanctuary for loved ones.${toneNote}`,
    whatHappened: `A decade of staying in your comfort zone bore fruit in deep security, robust health, and unbroken peace.`,
    whyItMattered: `You completely avoided the mental and physical toll of burnout that eroded so many of your ambitious peers.`,
    whatChanged: `Simplicity became your greatest luxury; you mastered the rare human art of being genuinely present in the moment.`,
    opportunities: `Lifelong friendships that span decades, abundant free time, and an unbroken sense of domestic security.`,
    challenges: `Occasional gentle daydreams about unvisited foreign lands or unimagined careers.`,
    parallelReflection: `In your original path, you are working 70-hour weeks navigating corporate restructurings and boardroom politics.`,
    metrics: { fulfillment: 86, stability: 98, novelty: 44, connection: 94 },
  });

  // Chapter 5: Synthesis
  aEvents.push({
    id: `evt-a-${milestoneAges[4]}-legacy`,
    title: 'The Proven Summit & Weary Triumph',
    age: milestoneAges[4],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Proven Summit',
    description: `At age ${milestoneAges[4]}, ${name} stands at the pinnacle of your career. You have wealth, authority, and industry acclaim—yet you occasionally wonder if the decades of sacrifice were worth the sleepless nights.${toneNote}`,
    whatHappened: `You reached the highest levels of professional achievement through unbroken, fierce determination.`,
    whyItMattered: `Delivered generational material wealth and undisputed professional prestige.`,
    whatChanged: `Your identity became permanently fused with your professional status and achievements.`,
    opportunities: `Generational financial assets, public honors, and advisory board directorships.`,
    challenges: `A quiet exhaustion and realizing that material prestige does not automatically purchase inner serenity.`,
    parallelReflection: `In your alternate path, you lived a simple, healthy life of unbroken peace and quiet contentment.`,
    metrics: { fulfillment: 76, stability: 88, novelty: 55, connection: 70 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[4]}-polymath`,
    title: 'The Master of Gentle Living',
    age: milestoneAges[4],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Sanctuary Matures',
    description: `At age ${milestoneAges[4]}, ${name} looks across an adult life free from ulcer-inducing corporate crises or lonely hotel rooms. You have cultivated a beloved, grounded ecosystem where every friend, corner, and ritual is deeply cherished.${toneNote}`,
    whatHappened: `You perfected the art of contentment, proving that a rich human life does not require conquering the outside world.`,
    whyItMattered: `You protected your life from unnecessary suffering, living with dignity, kindness, and low stress.`,
    whatChanged: `All lingering FOMO vanished into deep gratitude for the wisdom of having stayed true to your peace.`,
    opportunities: `Robust physical vitality, deep roots in your community, and freedom from existential anxiety.`,
    challenges: `None remaining—contentment and security are their own profound fulfillment.`,
    parallelReflection: `In your original path, you sacrificed decades to boardroom pressure and high-stakes executive tension.`,
    metrics: { fulfillment: 90, stability: 98, novelty: 46, connection: 95 },
  });

  // Chapter 6: The Panoramic Vista
  aEvents.push({
    id: `evt-a-${milestoneAges[5]}-vista`,
    title: 'The Fortress of Striving',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Striver\'s Panorama',
    description: `At age ${milestoneAges[5]}, seated in an estate won through decades of relentless ambition, ${name} looks back across a life of intense battles and hard-earned victories. You proved your strength to the world.${toneNote}`,
    whatHappened: `Celebrated the hard-won harvest of a life spent in the arena of intense competition and ambition.`,
    whyItMattered: `Built an enduring fortress of financial security and public respect through sheer willpower.`,
    whatChanged: `An enduring pride in your ability to survive outside any comfort zone and triumph over adversity.`,
    opportunities: `Philanthropic giving, mentoring ambitious newcomers, and savoring the spoils of hard-won victory.`,
    challenges: `Reflecting upon the simpler, quieter life that was traded away along the way.`,
    parallelReflection: `In your alternate path, you enjoyed a lifetime of unbroken tranquility and emotional peace in your comfortable harbor.`,
    metrics: { fulfillment: 80, stability: 90, novelty: 58, connection: 74 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[5]}-vista`,
    title: 'The Tranquil Horizon of Peace',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Tranquil Horizon',
    description: `At age ${milestoneAges[5]}, resting in the familiar comfort of your chosen sanctuary, ${name} looks back upon a life blessed with peace, health, and genuine presence. Choosing not to leave your comfort zone was the profound wisdom to cherish what truly matters. You lived with serenity, safety, and an untroubled heart.${toneNote}`,
    whatHappened: `You celebrated a full life milestone surrounded by lifelong friends, uncompromised health, and deep emotional peace.`,
    whyItMattered: `You proved that true success is living on your own terms and protecting your happiness, not pleasing society's hustle culture.`,
    whatChanged: `A deep, luminous serenity that comes from knowing you never allowed the chaotic world to steal your peace.`,
    opportunities: `A peaceful elder presence, gentle wisdom, and an untroubled conscience free from regret.`,
    challenges: `None remaining—the celebration of an authentic, gentle life lived in total harmony with oneself.`,
    parallelReflection: `In your original path, you spent your life running in the corporate marathon, trading tranquility for public accolades.`,
    metrics: { fulfillment: 94, stability: 99, novelty: 48, connection: 96 },
  });

  return {
    realityAEvents: aEvents,
    realityBEvents: bEvents,
    themeA: 'High-stakes ambition, competitive striving & external achievement outside the comfort zone',
    themeB: 'The sanctuary of the familiar, emotional tranquility & peaceful living in the comfort zone',
  };
}

// ============================================================================
// ARCHETYPE 1: STUDENT / ACADEMIA VS INDUSTRY
// ============================================================================
function buildStudentAcademiaArc(ctx: NarrativeContext) {
  const { name, age, milestoneAges, decisionPrompt, alternateDirection, toneNote } = ctx;
  const aEvents: LifeEvent[] = [];
  const bEvents: LifeEvent[] = [];

  // Chapter 1: The Crossroads (Origin)
  aEvents.push({
    id: `evt-a-${age}-origin`,
    title: 'The Industrial Contract Signed',
    age: milestoneAges[0],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Pragmatic Contract',
    description: `At age ${age}, ${name} evaluated "${decisionPrompt}", but chose to sign the corporate employment offer. Walking away from theoretical academic research, you received your first corporate badge and signed a lease on your own apartment with a steady paycheck.${toneNote}`,
    whatHappened: `You opted for industry placement over graduate school, securing immediate financial autonomy.`,
    whyItMattered: `Closed the door on research stipends and opened a path of compounding commercial experience.`,
    whatChanged: `Your focus shifted from abstract papers and seminars to shipping production features and quarterly deliverables.`,
    opportunities: `Rapid financial independence, mentorship from senior engineers, and practical execution mastery.`,
    challenges: `The lingering curiosity of what intellectual frontiers you left unexplored in the lab.`,
    parallelReflection: `In your alternate story, you rejected the commercial offer to enter the graduate research lab on a frugal stipend.`,
    metrics: { fulfillment: 70, stability: 92, novelty: 45, connection: 76 },
  });

  bEvents.push({
    id: `evt-b-${age}-divergence`,
    title: 'The Research Fellow\'s Desk',
    age: milestoneAges[0],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Ivory Tower Threshold',
    description: `At age ${age}, ${name} declined the commercial salary and chose: "${alternateDirection}". You claimed a shared desk in a university research laboratory, surrounded by whiteboards, peer-reviewed journals, and late-night intellectual debates.${toneNote}`,
    whatHappened: `You committed to advanced research and graduate study, accepting a modest stipend for intellectual freedom.`,
    whyItMattered: `Prioritized rigorous foundational discovery over early material accumulation.`,
    whatChanged: `Your currency became citations, novel methodologies, and deep theoretical understanding rather than corporate bonuses.`,
    opportunities: `Direct mentorship under renowned professors, access to specialized scientific equipment, and intellectual autonomy.`,
    challenges: `Living frugally while watching industry peers purchase cars and save down payments.`,
    parallelReflection: `In your original path, you began working as a well-paid industry professional with structured hours.`,
    metrics: { fulfillment: 84, stability: 48, novelty: 94, connection: 68 },
  });

  // Chapter 2: The Early Crucible
  aEvents.push({
    id: `evt-a-${milestoneAges[1]}-compound`,
    title: 'Lead Architect & Team Promotion',
    age: milestoneAges[1],
    category: 'career',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Corporate Rhythm',
    description: `At age ${milestoneAges[1]}, ${name} earns a significant promotion. Your commercial instincts have sharpened; you bridge client requirements with engineering feasibility, earning the trust of executive leadership and building substantial savings.${toneNote}`,
    whatHappened: `Delivered a critical corporate project that solidified your reputation as an indispensable team pillar.`,
    whyItMattered: `Demonstrated commercial execution capability and unlocked substantial equity grants.`,
    whatChanged: `Less operational uncertainty; comfortable material living and predictable work weeks.`,
    opportunities: `Stepping into engineering management or senior enterprise architecture.`,
    challenges: `Combating intellectual restlessness when tasks become administrative rather than inventive.`,
    parallelReflection: `In your alternate path, you are debugging complex lab simulations late at night, wrestling with stubborn experimental anomalies.`,
    metrics: { fulfillment: 72, stability: 93, novelty: 46, connection: 80 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[1]}-crucible`,
    title: 'The First Landmark Publication',
    age: milestoneAges[1],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Peer-Review Crucible',
    description: `At age ${milestoneAges[1]}, after eighteen months of null results, ${name}'s experimental methodology yields an unexpected breakthrough. Your first-author paper is accepted to a premier international symposium, drawing inquiries from global researchers.${toneNote}`,
    whatHappened: `Overcame intense methodological dead ends to publish a novel theoretical discovery.`,
    whyItMattered: `Validated your academic bet and established your credibility on the international research stage.`,
    whatChanged: `Shifted from a tentative graduate student to an authoritative specialist in your sub-discipline.`,
    opportunities: `Invited symposium presentations, international travel grants, and cross-university collaborations.`,
    challenges: `Burnout from grueling 70-hour research weeks and academic politics.`,
    parallelReflection: `In your original path, you were promoted to senior engineer, enjoying financial comfort and predictable weekends.`,
    metrics: { fulfillment: 88, stability: 54, novelty: 92, connection: 72 },
  });

  // Chapter 3: The Distinctive Shift
  aEvents.push({
    id: `evt-a-${milestoneAges[2]}-anchor`,
    title: 'Director of Technology & Institutional Authority',
    age: milestoneAges[2],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Senior Executive Track',
    description: `At age ${milestoneAges[2]}, ${name} commands a multi-million-dollar departmental budget and a team of forty specialists. You navigate board presentations, mentor rising talent, and enjoy high social prestige in the business community.${toneNote}`,
    whatHappened: `Ascended to director-level leadership with significant organizational influence.`,
    whyItMattered: `Secured generational financial stability and institutional mastery.`,
    whatChanged: `Your work is primarily strategic, relational, and managerial rather than hands-on technical.`,
    opportunities: `Guiding large-scale technological policy and sponsoring company-wide innovations.`,
    challenges: `The quiet awareness that you have become an administrator of systems rather than a creator of ideas.`,
    parallelReflection: `In your alternate path, you defended your doctoral dissertation and was awarded a coveted postdoctoral fellowship.`,
    metrics: { fulfillment: 75, stability: 95, novelty: 50, connection: 84 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[2]}-sovereign`,
    title: 'Doctoral Defense & The Sovereign Fellowship',
    age: milestoneAges[2],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Defended Dissertation',
    description: `At age ${milestoneAges[2]}, ${name} stands before the faculty committee and successfully defends a groundbreaking doctoral thesis. Awarded a prestigious independent research fellowship, you are granted your own laboratory space and funding to pursue untamed questions.${toneNote}`,
    whatHappened: `Successfully defended your PhD and secured autonomous principal investigator status.`,
    whyItMattered: `Earned complete intellectual sovereignty to direct your own scientific inquiry.`,
    whatChanged: `You transitioned from executing others' grants to setting the research agenda for a laboratory.`,
    opportunities: `Directing graduate researchers, filing foundational patents, and shaping scientific dogma.`,
    challenges: `Constant grant-writing pressure and the ruthless competition for tenure-track chairs.`,
    parallelReflection: `In your original path, you are managing forty corporate engineers and earning five times the academic salary.`,
    metrics: { fulfillment: 91, stability: 62, novelty: 90, connection: 75 },
  });

  // Chapter 4: The Crucible / Stress Test
  aEvents.push({
    id: `evt-a-${milestoneAges[3]}-reckoning`,
    title: 'The Enterprise Restructuring Reckoning',
    age: milestoneAges[3],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Executive Crossroads',
    description: `At age ${milestoneAges[3]}, an industry acquisition forces a corporate reorganization. With your financial security firmly established, ${name} spends quiet evenings questioning whether executive politics fulfill the original curiosity that drew you to the field in youth.${toneNote}`,
    whatHappened: `Weathered a major corporate merger with wealth intact, sparking deep reflection on purpose.`,
    whyItMattered: `Forced a separation between external corporate titles and personal intellectual worth.`,
    whatChanged: `Beginterface seeking meaning through philanthropy, guest lectures, and outside interests.`,
    opportunities: `Angel investing in technical founders or negotiating a flexible advisory contract.`,
    challenges: `Overcoming the golden handcuffs that keep you bound to corporate routine.`,
    parallelReflection: `In your alternate path, you are leading a university lab, having published a monograph that sparked international debate.`,
    metrics: { fulfillment: 73, stability: 92, novelty: 46, connection: 82 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[3]}-reinvention`,
    title: 'The Deep-Tech Spinout Dilemma',
    age: milestoneAges[3],
    category: 'creative',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Spinout Dilemma',
    description: `At age ${milestoneAges[3]}, venture capitalists offer to back a deep-tech spinout company based on ${name}'s patented research. You stand at a fork between pure academic contemplation and commercializing your lab's breakthroughs for global impact.${toneNote}`,
    whatHappened: `Your academic lab produced a breakthrough ripe for planetary-scale commercial deployment.`,
    whyItMattered: `Challenged the purist academic boundary between abstract theory and tangible real-world application.`,
    whatChanged: `You learned to speak both the language of peer-reviewed journals and venture term sheets.`,
    opportunities: `Directing a dual career as both university chair and scientific founder.`,
    challenges: `Navigating university conflicts of interest and academic skepticism toward commercial ventures.`,
    parallelReflection: `In your original path, you are a vice president navigating post-acquisition executive committees.`,
    metrics: { fulfillment: 86, stability: 66, novelty: 93, connection: 78 },
  });

  // Chapter 5: Synthesis
  aEvents.push({
    id: `evt-a-${milestoneAges[4]}-legacy`,
    title: 'Senior Fellow & Industry Statesman',
    age: milestoneAges[4],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Senior Statesman',
    description: `At age ${milestoneAges[4]}, ${name} serves as a distinguished enterprise fellow. Respected across the tech sector, you advise government regulators, mentor rising directors, and enjoy unbroken family and financial peace.${toneNote}`,
    whatHappened: `Achieved the pinnacle of industry respect, leaving behind an orderly, highly functional infrastructure.`,
    whyItMattered: `Proved the compounding power of reliability, loyalty, and deep institutional tenure.`,
    whatChanged: `You no longer have anything to prove to the market; your counsel is sought for wisdom rather than hustle.`,
    opportunities: `Endowing university research chairs with wealth built over decades of steady execution.`,
    challenges: `A gentle wistfulness whenever visiting an academic campus or reading scientific breakthroughs.`,
    parallelReflection: `In your alternate path, you are a tenured department chair directing a world-renowned institute.`,
    metrics: { fulfillment: 83, stability: 96, novelty: 52, connection: 88 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[4]}-polymath`,
    title: 'Chair of Department & Institute Director',
    age: milestoneAges[4],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Tenured Chair',
    description: `At age ${milestoneAges[4]}, ${name} is appointed Endowed Chair of the department and Director of the Research Institute. Having trained two generations of doctoral students, your laboratory's paradigm is taught in standard university curricula worldwide.${toneNote}`,
    whatHappened: `Built a self-sustaining intellectual school of thought that fundamentally advanced human knowledge.`,
    whyItMattered: `Realized the full promise of the youthful gamble made at age ${age}.`,
    whatChanged: `Your legacy is etched into foundational literature, cited thousands of times across the globe.`,
    opportunities: `Awarding doctoral degrees, consulting for international scientific academies, and shaping global research policy.`,
    challenges: `Managing extensive administrative burdens while protecting personal research time.`,
    parallelReflection: `In your original path, you retired from an executive vice presidency with generational wealth and a peaceful hearth.`,
    metrics: { fulfillment: 94, stability: 78, novelty: 87, connection: 84 },
  });

  // Chapter 6: The Panoramic Vista
  aEvents.push({
    id: `evt-a-${milestoneAges[5]}-peace`,
    title: 'The Calm Harbor of Industry',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Calm Harbor',
    description: `At age ${milestoneAges[5]}, seated in a sunlit home overlooking grounds made possible by lifelong dedication, ${name} looks back across the years. The choice to enter industry delivered protection, unbroken stability, and deep care for everyone who relied on you.${toneNote}`,
    whatHappened: `A contented retrospective over a career of honor, material stewardship, and quiet protection.`,
    whyItMattered: `Affirmed that choosing stability was not a compromise, but a noble and deeply fruitful life architecture.`,
    whatChanged: `A profound inner peace free from financial anxieties or the relentless insecurity of academic funding.`,
    opportunities: `Guiding grandchildren, funding scholarships, and savoring the quiet rewards of a well-ordered life.`,
    challenges: `None remaining—a settled gratitude for the path you walked.`,
    parallelReflection: `In your alternate path, your name is carved into university symposium halls, having traded corporate wealth for scientific immortality.`,
    metrics: { fulfillment: 86, stability: 97, novelty: 50, connection: 92 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[5]}-vista`,
    title: 'The Scientific Immortality Vista',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Intellectual Monument',
    description: `At age ${milestoneAges[5]}, honored at an international jubilee in your discipline, ${name} gazes upon former students who now hold chairs across six continents. You lived simply, wrestled with truth, and pushed the boundary of human comprehension a few inches forward.${toneNote}`,
    whatHappened: `Witnessed the compounding cultural and scientific legacy created by choosing the research desk at age ${age}.`,
    whyItMattered: `Proved that choosing curiosity over immediate wealth created a life of transcendent purpose.`,
    whatChanged: `A deep, luminous gratitude for the young scholar who dared to live on black coffee and research papers.`,
    opportunities: `Publishing a reflective intellectual autobiography and advising the global scientific academy.`,
    challenges: `None remaining—a celebration of an authentic life dedicated to the expansion of human knowledge.`,
    parallelReflection: `In your original path, you lived in luxury, shielded your loved ones, and led a peaceful, highly respected corporate life.`,
    metrics: { fulfillment: 96, stability: 80, novelty: 89, connection: 88 },
  });

  return {
    realityAEvents: aEvents,
    realityBEvents: bEvents,
    themeA: 'Corporate technical execution, executive leadership & compounding financial security',
    themeB: 'Theoretical scientific research, doctoral discovery & intellectual sovereignty',
  };
}

// ============================================================================
// ARCHETYPE 2: INTERNATIONAL RELOCATION / ABROAD
// ============================================================================
function buildRelocationArc(ctx: NarrativeContext) {
  const { name, age, milestoneAges, decisionPrompt, alternateDirection, toneNote } = ctx;
  const aEvents: LifeEvent[] = [];
  const bEvents: LifeEvent[] = [];

  // Chapter 1: The Crossroads
  aEvents.push({
    id: `evt-a-${age}-origin`,
    title: 'The Roots Kept in Homeland Soil',
    age: milestoneAges[0],
    category: 'relationship',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Anchored Soil',
    description: `At age ${age}, ${name} considered "${decisionPrompt}", but chose to remain in familiar domestic coordinates. You signed a local lease near family and close friends, grounded in the ease of native language, shared cultural shorthand, and generational support.${toneNote}`,
    whatHappened: `You declined the international relocation offer, choosing domestic grounding over foreign disorientation.`,
    whyItMattered: `Protected intimate family connections, cultural belonging, and established domestic networks.`,
    whatChanged: `Your life deepened within familiar geography; weekends remained centered around longtime friends and hometown rituals.`,
    opportunities: `Deepening generational ties, investing in domestic real estate, and rapid local career advancement.`,
    challenges: `The recurring question on rainy evenings of what you might have discovered beyond domestic borders.`,
    parallelReflection: `In your alternate path, you packed two suitcases, boarded an international flight, and landed in an unfamiliar foreign metropolis.`,
    metrics: { fulfillment: 74, stability: 92, novelty: 42, connection: 88 },
  });

  bEvents.push({
    id: `evt-b-${age}-divergence`,
    title: 'The Two Suitcases on Foreign Pavement',
    age: milestoneAges[0],
    category: 'relocation',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Foreign Threshold',
    description: `At age ${age}, ${name} crossed the oceanic threshold: "${alternateDirection}". You landed in a bustling foreign capital with two suitcases, navigated the subway in a second language, and unlocked the door to a modest apartment smelling of foreign timber and rain.${toneNote}`,
    whatHappened: `You left your home country to start a completely new life abroad in an unfamiliar cultural landscape.`,
    whyItMattered: `Shattered the domestic comfort bubble to test your adaptability on global coordinates.`,
    whatChanged: `Every mundane interaction—from opening a bank account to buying groceries—became an exercise in humility and learning.`,
    opportunities: `Total reinvention, rapid linguistic immersion, and an unscripted clean slate.`,
    challenges: `Overcoming acute bouts of homesickness and the bureaucratic friction of foreign residency.`,
    parallelReflection: `In your original path, you spent Sunday dinner at your parents' house, surrounded by familiar warmth and effortless belonging.`,
    metrics: { fulfillment: 82, stability: 44, novelty: 98, connection: 58 },
  });

  // Chapter 2: The Early Crucible
  aEvents.push({
    id: `evt-a-${milestoneAges[1]}-compound`,
    title: 'Home Ownership & Hometown Tenure',
    age: milestoneAges[1],
    category: 'relationship',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Local Cornerstone',
    description: `At age ${milestoneAges[1]}, ${name} purchases a permanent home in your home community. You are surrounded by childhood friends who attend your housewarming, and your professional reputation expands steadily through local referrals.${toneNote}`,
    whatHappened: `Purchased property in your native community, cementing long-term social and civic roots.`,
    whyItMattered: `Built generational stability and deep community trust that cannot be replicated abroad.`,
    whatChanged: `Your routines became centered around neighborhood stewardship, family celebrations, and local institutions.`,
    opportunities: `Leading local community boards and cultivating friendships that span decades.`,
    challenges: `Combating insularity as conversations center around familiar domestic topics.`,
    parallelReflection: `In your alternate path, you are navigating visa renewal appointments and ordering coffee in an adoptive foreign dialect.`,
    metrics: { fulfillment: 76, stability: 94, novelty: 45, connection: 90 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[1]}-crucible`,
    title: 'The First Winter & The Adoptive Tribe',
    age: milestoneAges[1],
    category: 'relocation',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Expat Crucible',
    description: `At age ${milestoneAges[1]}, having weathered a dark first winter abroad, ${name} experiences the quiet magic of cultural integration. You celebrate your birthday with a diverse circle of fellow expats and locals, discovering that you no longer translate your thoughts in your head before speaking.${toneNote}`,
    whatHappened: `Crossed the difficult threshold from foreign tourist to integrated resident with bilingual fluency.`,
    whyItMattered: `Forged resilient self-reliance and proved you could flourish without domestic crutches.`,
    whatChanged: `You developed an international mindset and formed friendships with people from six different continents.`,
    opportunities: `Working with multinational organizations and traveling across neighboring borders on weekends.`,
    challenges: `The melancholy of missing weddings, birthdays, and the aging of parents back home.`,
    parallelReflection: `In your original path, you attended every family gathering and bought a home in the neighborhood you grew up in.`,
    metrics: { fulfillment: 85, stability: 58, novelty: 93, connection: 68 },
  });

  // Chapter 3: Distinctive Contribution
  aEvents.push({
    id: `evt-a-${milestoneAges[2]}-anchor`,
    title: 'Civic Pillar & Multi-Generational Hearth',
    age: milestoneAges[2],
    category: 'relationship',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Community Pillar',
    description: `At age ${milestoneAges[2]}, ${name} is a beloved fixture of your hometown. You know the local shopkeepers, organize neighborhood celebrations, and provide daily emotional support to aging family members within a ten-minute drive.${toneNote}`,
    whatHappened: `Became an indispensable emotional and social bedrock for extended family and local peers.`,
    whyItMattered: `Offered the priceless gift of presence during the defining years of loved ones' lives.`,
    whatChanged: `Deep, effortless connection replaced any lingering desire for restless wandering.`,
    opportunities: `Stepping into regional leadership and preserving generational cultural traditions.`,
    challenges: `Occasional wistfulness when looking at travel magazines or foreign documentaries.`,
    parallelReflection: `In your alternate path, you became head of international relations for an agency across the sea.`,
    metrics: { fulfillment: 80, stability: 96, novelty: 46, connection: 94 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[2]}-sovereign`,
    title: 'The Transnational Studio & Global Career',
    age: milestoneAges[2],
    category: 'career',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Cultural Bridge',
    description: `At age ${milestoneAges[2]}, ${name} achieves major professional standing as an international bridge director. Leveraging your rare dual-cultural fluency, you negotiate partnerships between your host country and global markets, respected for your cosmopolitan poise.${toneNote}`,
    whatHappened: `Turned outsider perspective into a high-leverage international competitive advantage.`,
    whyItMattered: `Demonstrated that cultural dislocation can compound into rare geopolitical and business mastery.`,
    whatChanged: `You move effortlessly between world capitals, speaking multiple languages with native cadence.`,
    opportunities: `Directing cross-continental initiatives and securing permanent residency abroad.`,
    challenges: `Feeling like an outsider everywhere—too foreign for your homeland, yet never fully native abroad.`,
    parallelReflection: `In your original path, you live in complete cultural harmony surrounded by lifelong neighbors.`,
    metrics: { fulfillment: 89, stability: 68, novelty: 91, connection: 76 },
  });

  // Chapter 4: The Pivot / Stress Test
  aEvents.push({
    id: `evt-a-${milestoneAges[3]}-reckoning`,
    title: 'The Generational Caretaker\'s Grace',
    age: milestoneAges[3],
    category: 'relationship',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Sacred Duty',
    description: `At age ${milestoneAges[3]}, a family health crisis demands steady leadership. Because ${name} remained local, you guide your relatives through medical logistics and emotional recovery, feeling profound gratitude that you were physically present when it mattered most.${toneNote}`,
    whatHappened: `Successfully navigated a major family emergency through your daily local presence.`,
    whyItMattered: `Affirmed the deep moral wisdom of choosing loyalty and family proximity over personal wanderlust.`,
    whatChanged: `Deepened your bond with family beyond measure; solidified your role as the family's rock.`,
    opportunities: `Inheriting and stewarding generational family assets and community heirlooms.`,
    challenges: `The heavy emotional weight of continuous caretaking without international escape.`,
    parallelReflection: `In your alternate path, you had to book an emergency red-eye flight across twelve time zones, arriving after the crisis peaked.`,
    metrics: { fulfillment: 78, stability: 93, novelty: 44, connection: 95 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[3]}-reinvention`,
    title: 'The Citizenship Threshold & Transnational Roots',
    age: milestoneAges[3],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Citizenship Vow',
    description: `At age ${milestoneAges[3]}, in a formal municipal hall, ${name} takes the oath of citizenship in your adoptive country. Holding dual passports, you marvel at how an impulse at age ${age} transformed you from a nervous traveler into a permanent citizen of two civilizations.${toneNote}`,
    whatHappened: `Earned permanent dual citizenship, formalizing your place in your adoptive society.`,
    whyItMattered: `Erased the perpetual visa anxieties of your twenties and anchored your international presence.`,
    whatChanged: `You acquired voting rights, permanent property ownership, and deep cross-cultural authority abroad.`,
    opportunities: `Purchasing international property and mentoring incoming immigrants and expatriates.`,
    challenges: `The quiet pang of dual allegiance and the physical distance that still separates you from origin soil.`,
    parallelReflection: `In your original path, your entire life played out within thirty miles of where you were born.`,
    metrics: { fulfillment: 90, stability: 74, novelty: 88, connection: 80 },
  });

  // Chapter 5: Synthesis
  aEvents.push({
    id: `evt-a-${milestoneAges[4]}-legacy`,
    title: 'The Patriarch/Matriarch of the Clan',
    age: milestoneAges[4],
    category: 'relationship',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Multi-Generational Hearth',
    description: `At age ${milestoneAges[4]}, holiday tables at ${name}'s house seat three generations. Your home is rich with laughter, shared local memories, and unbroken traditions that have anchored your family through decades of social change.${toneNote}`,
    whatHappened: `Presided over a thriving, cohesive extended family rooted in mutual loyalty.`,
    whyItMattered: `Proved that the deepest wealth on earth is lifelong, unbroken human connection.`,
    whatChanged: `You feel completely at home in every corner of your town, greeted with warmth wherever you walk.`,
    opportunities: `Leaving generational property and unbroken emotional security to your heirs.`,
    challenges: `None remaining—a life defined by profound emotional richness and belonging.`,
    parallelReflection: `In your alternate path, you are dining in a cosmopolitan rooftop terrace in Tokyo or Paris with international colleagues.`,
    metrics: { fulfillment: 88, stability: 96, novelty: 48, connection: 96 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[4]}-polymath`,
    title: 'The Transnational Bridge Foundation',
    age: milestoneAges[4],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Polyglot Legacy',
    description: `At age ${milestoneAges[4]}, ${name} establishes an international cultural exchange foundation. Having lived across continents for decades, you fund scholarships for young people eager to bridge cultural divides and foster understanding across borders.${toneNote}`,
    whatHappened: `Founded an international exchange initiative bridging your native homeland and adoptive culture.`,
    whyItMattered: `Synthesized your two lives into a permanent institution of cross-cultural peace and learning.`,
    whatChanged: `Your legacy is international; your home is a salon visited by artists and thinkers from across the earth.`,
    opportunities: `Directing cross-continental philanthropic initiatives and publishing memoirs on migration.`,
    challenges: `The bittersweet realization that no single country can ever hold your entire soul.`,
    parallelReflection: `In your original path, you are the cornerstone of your local community, having rarely traveled beyond native borders.`,
    metrics: { fulfillment: 93, stability: 80, novelty: 86, connection: 85 },
  });

  // Chapter 6: The Panoramic Vista
  aEvents.push({
    id: `evt-a-${milestoneAges[5]}-peace`,
    title: 'The Deep Peace of Unbroken Roots',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Sacred Ground',
    description: `At age ${milestoneAges[5]}, sitting on your porch surrounded by trees planted in your youth, ${name} feels the deep, quiet benediction of a life anchored in native soil. You stayed, you loved, you protected, and your people flourished in your care.${toneNote}`,
    whatHappened: `A settled retrospective over a life of deep domestic devotion and unbroken belonging.`,
    whyItMattered: `Affirmed that choosing your origins was an act of profound courage, loyalty, and emotional wisdom.`,
    whatChanged: `A deep, luminous serenity free from the restlessness of perpetual travel.`,
    opportunities: `Watching grandchildren grow up in the same gardens that sheltered your childhood.`,
    challenges: `None remaining—a life crowned with unconditional familial love.`,
    parallelReflection: `In your alternate path, you are watching the sun set over a foreign harbor, having lived an extraordinary international adventure.`,
    metrics: { fulfillment: 90, stability: 98, novelty: 50, connection: 98 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[5]}-vista`,
    title: 'The Citizen of the World Panorama',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Global Horizon',
    description: `At age ${milestoneAges[5]}, looking across the bay of your adoptive foreign home, ${name} smiles at the extraordinary life that began with two suitcases at age ${age}. You ventured into the unknown, conquered fear, and built a home across the earth.${toneNote}`,
    whatHappened: `Celebrated the panoramic tapestry of an international life woven from courage and cross-cultural wonder.`,
    whyItMattered: `Proved that home is not merely where you were born, but the world you have the courage to embrace.`,
    whatChanged: `An unshakeable cosmopolitan wisdom that views humanity through a boundaryless, compassionate lens.`,
    opportunities: `Leaving an inspiring precedent for anyone yearning to step beyond their native borders.`,
    challenges: `None remaining—a celebration of an unscripted, fearless global journey.`,
    parallelReflection: `In your original path, your life was simpler, profoundly stable, and sheltered by the hometown hearth.`,
    metrics: { fulfillment: 95, stability: 82, novelty: 90, connection: 88 },
  });

  return {
    realityAEvents: aEvents,
    realityBEvents: bEvents,
    themeA: 'Deep generational roots, family presence & unbroken domestic belonging',
    themeB: 'Transnational integration, cross-cultural mastery & cosmopolitan discovery',
  };
}

// ============================================================================
// ARCHETYPE 3: ENTREPRENEURSHIP / VENTURE VS CORPORATE STABILITY
// ============================================================================
function buildEntrepreneurshipArc(ctx: NarrativeContext) {
  const { name, age, milestoneAges, decisionPrompt, alternateDirection, toneNote } = ctx;
  const aEvents: LifeEvent[] = [];
  const bEvents: LifeEvent[] = [];

  // Chapter 1: The Crossroads
  aEvents.push({
    id: `evt-a-${age}-origin`,
    title: 'The Golden Track Retained',
    age: milestoneAges[0],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Insulated Ladder',
    description: `At age ${age}, ${name} evaluated "${decisionPrompt}", but chose to remain on the established corporate ladder. You accepted a secure salary, generous medical coverage, and structured career progression, shielding yourself from the volatile insolvency of early-stage startups.${toneNote}`,
    whatHappened: `You stayed in your corporate role, opting for predictable compensation over entrepreneurial risk.`,
    whyItMattered: `Preserved material peace of mind and shielded your personal savings from venture volatility.`,
    whatChanged: `Your days remained bounded by standard corporate hours, quarterly performance reviews, and dependable paychecks.`,
    opportunities: `Rapid accumulation of retirement savings, corporate training, and low personal liability.`,
    challenges: `Wrestling with the quiet suspicion that you are building someone else's dream rather than your own.`,
    parallelReflection: `In your alternate path, you resigned from the company, forfeited your stock options, and incorporated your own venture.`,
    metrics: { fulfillment: 68, stability: 94, novelty: 40, connection: 76 },
  });

  bEvents.push({
    id: `evt-b-${age}-divergence`,
    title: 'The Incorporation Certificate & Zero Runway',
    age: milestoneAges[0],
    category: 'career',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Clean Break',
    description: `At age ${age}, ${name} submitted your formal resignation and stepped into: "${alternateDirection}". Armed with personal savings, a shared co-working desk, and an unproven thesis, you officially incorporated your enterprise and took total operational responsibility.${toneNote}`,
    whatHappened: `You walked away from corporate security to build an autonomous business from the ground up.`,
    whyItMattered: `Traded institutional safety for absolute agency and sovereign creative ownership.`,
    whatChanged: `You became responsible for every single detail: product development, sales calls, legal formation, and cash runway.`,
    opportunities: `Unlimited upside, boundless creative freedom, and total ownership of your daily calendar.`,
    challenges: `The visceral anxiety of watching personal savings decline each month while testing product-market fit.`,
    parallelReflection: `In your original path, you received your predictable corporate direct deposit and logged off at 6 PM.`,
    metrics: { fulfillment: 85, stability: 40, novelty: 96, connection: 64 },
  });

  // Chapter 2: The Early Crucible
  aEvents.push({
    id: `evt-a-${milestoneAges[1]}-compound`,
    title: 'Senior Management & Stock Vesting',
    age: milestoneAges[1],
    category: 'career',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Compounding Package',
    description: `At age ${milestoneAges[1]}, ${name} reaches senior management. With significant equity vesting and an expanding corporate network, you enjoy high respect in the enterprise ecosystem, taking pleasant vacations without work interruptions.${toneNote}`,
    whatHappened: `Achieved mid-career executive status with high compounding compensation.`,
    whyItMattered: `Secured personal wealth and proved your organizational execution competence.`,
    whatChanged: `More delegation and political navigation; complete detachment of personal net worth from operational risk.`,
    opportunities: `Advancing to Vice President and managing high-visibility corporate initiatives.`,
    challenges: `Frustration with bureaucratic committees when attempting innovative projects.`,
    parallelReflection: `In your alternate path, you are cold-calling potential clients and pitching your MVP to skeptical angel investors.`,
    metrics: { fulfillment: 72, stability: 94, novelty: 44, connection: 80 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[1]}-crucible`,
    title: 'The First Hundred Paying Customers',
    age: milestoneAges[1],
    category: 'career',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Product-Market Breakthrough',
    description: `At age ${milestoneAges[1]}, after countless rejections and two painful product iterations, ${name}'s venture achieves break-even cash flow. You sign your first flagship commercial enterprise contract, hire your first two full-time employees, and celebrate in a late-night diner.${toneNote}`,
    whatHappened: `Survived the treacherous valley of death to validate product-market fit and achieve cash-flow viability.`,
    whyItMattered: `Proved that your business thesis was a genuine commercial reality, not an idle daydream.`,
    whatChanged: `Shifted from frantic survival to hiring, managing unit economics, and customer success.`,
    opportunities: `Raising growth capital on favorable terms or scaling the business organically from profits.`,
    challenges: `The weight of payroll responsibility and the relentless demands of early customer support.`,
    parallelReflection: `In your original path, you were promoted to senior manager with generous stock bonuses and paid leave.`,
    metrics: { fulfillment: 90, stability: 55, novelty: 92, connection: 70 },
  });

  // Chapter 3: Distinctive Contribution
  aEvents.push({
    id: `evt-a-${milestoneAges[2]}-anchor`,
    title: 'Vice President of Division & Institutional Stability',
    age: milestoneAges[2],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Vice Presidency',
    description: `At age ${milestoneAges[2]}, ${name} is appointed Vice President. Managing a division of seventy people, you wield institutional authority, attend industry conferences as a keynote panelist, and enjoy complete financial insulation.${toneNote}`,
    whatHappened: `Earned executive authority within an industry-leading corporate enterprise.`,
    whyItMattered: `Reached the upper echelon of corporate management through steady, compounding loyalty.`,
    whatChanged: `Your schedule is dominated by executive strategy, resource allocation, and talent governance.`,
    opportunities: `Directing corporate strategy and mentoring rising departmental leaders.`,
    challenges: `The awareness that true autonomy belongs to company owners, not corporate officers.`,
    parallelReflection: `In your alternate path, you scaled your company to sixty employees across three offices.`,
    metrics: { fulfillment: 76, stability: 96, novelty: 48, connection: 84 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[2]}-sovereign`,
    title: 'Scaling the Engine: Sixty Employees & Sovereign Revenue',
    age: milestoneAges[2],
    category: 'career',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Sovereign Enterprise',
    description: `At age ${milestoneAges[2]}, ${name}'s company reaches sixty employees and tens of millions in annual revenue. Operating with healthy margins and authentic market leadership, you answer to no corporate parent, having designed your company's culture according to your own values.${toneNote}`,
    whatHappened: `Scaled your independent venture into an established, profitable market leader.`,
    whyItMattered: `Achieved complete personal and operational sovereignty; you built an engine that runs under your own flag.`,
    whatChanged: `You transitioned from hands-on founder to chief executive, guiding vision and culture.`,
    opportunities: `Expanding into international markets or considering lucrative acquisition offers.`,
    challenges: `The high cognitive load of executive accountability and intense industry competition.`,
    parallelReflection: `In your original path, you are a corporate VP navigating internal reorganizations and board politics.`,
    metrics: { fulfillment: 92, stability: 70, novelty: 88, connection: 78 },
  });

  // Chapter 4: The Pivot / Stress Test
  aEvents.push({
    id: `evt-a-${milestoneAges[3]}-reckoning`,
    title: 'The Golden Handcuffs & Sabbatical Musings',
    age: milestoneAges[3],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Executive Sabbatical',
    description: `At age ${milestoneAges[3]}, with substantial vested equity secured, ${name} takes a month-long executive sabbatical. Resting by the coast, you reflect on whether corporate prestige was worth sacrificing the entrepreneurial adventures of your youth.${toneNote}`,
    whatHappened: `Stepped back from the corporate treadmill to evaluate your ultimate life priorities.`,
    whyItMattered: `Separated your personal self-worth from corporate titles and executive status.`,
    whatChanged: `Began advising early-stage founders and cultivating deep personal interests outside corporate walls.`,
    opportunities: `Using executive wealth to angel invest and mentor audacious startup founders.`,
    challenges: `The quiet regret of having never bet entirely on your own ideas.`,
    parallelReflection: `In your alternate path, you navigated a fierce market downturn, restructuring your business with agile founder resilience.`,
    metrics: { fulfillment: 74, stability: 94, novelty: 46, connection: 82 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[3]}-reinvention`,
    title: 'Navigating The Storm: The Pivot to Resilient Autonomy',
    age: milestoneAges[3],
    category: 'career',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Founder\'s Crucible',
    description: `At age ${milestoneAges[3]}, a sharp macroeconomic downturn disrupts your industry. Because ${name} built the enterprise with lean discipline, you make swift, decisive adjustments, protect your core team, and capture competitors' lost market share.${toneNote}`,
    whatHappened: `Successfully navigated a severe economic crisis that wiped out less resilient competitors.`,
    whyItMattered: `Proved that your real asset was not a lucky market cycle, but your hardened founder resilience.`,
    whatChanged: `Forged a leaner, more robust operating structure that positioned the firm for explosive recovery.`,
    opportunities: `Acquiring distressed assets and expanding market share during competitors' retreat.`,
    challenges: `The immense emotional strain of steering an organization through turbulence.`,
    parallelReflection: `In your original path, you were insulated by enterprise cash reserves while watching startups struggle.`,
    metrics: { fulfillment: 88, stability: 68, novelty: 91, connection: 82 },
  });

  // Chapter 5: Synthesis
  aEvents.push({
    id: `evt-a-${milestoneAges[4]}-legacy`,
    title: 'Senior Executive Advisor & Board Director',
    age: milestoneAges[4],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Boardroom Statesman',
    description: `At age ${milestoneAges[4]}, ${name} transitions from operational vice president to non-executive board director. You provide high-level governance, enjoy generous advisory retainers, and mentor rising executives without operational burnout.${toneNote}`,
    whatHappened: `Stepped onto corporate boards, enjoying prestige and financial independence without operational grind.`,
    whyItMattered: `Capped a stellar corporate career with institutional permanence and peace.`,
    whatChanged: `Your calendar is unhurried; you spend long mornings reading and afternoons advising.`,
    opportunities: `Endowing charitable foundations and enjoying uncompromised family stability.`,
    challenges: `None remaining—a model corporate career executed with flawless professionalism.`,
    parallelReflection: `In your alternate path, you rang the bell on an initial public offering or closed a transformative private sale.`,
    metrics: { fulfillment: 82, stability: 96, novelty: 52, connection: 88 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[4]}-polymath`,
    title: 'The Liquidity Event & The Sovereign Studio',
    age: milestoneAges[4],
    category: 'career',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Sovereign Exit',
    description: `At age ${milestoneAges[4]}, ${name} orchestrates a historic liquidity event, completing a secondary sale that rewards your early employees and delivers complete financial sovereignty. You establish a boutique incubator to back bold ideas born of genuine conviction.${toneNote}`,
    whatHappened: `Executed a multi-million-dollar liquidity event, achieving permanent financial and creative freedom.`,
    whyItMattered: `Rewarded everyone who trusted your vision at age ${age} and solidified your founder legacy.`,
    whatChanged: `You transitioned from running an operating business to syndicating capital and mentoring the next generation.`,
    opportunities: `Backing high-conviction ventures, funding scientific discovery, and living with zero commercial constraints.`,
    challenges: `Managing the sudden psychological vacuum that follows stepping down from the chief executive chair.`,
    parallelReflection: `In your original path, you are sitting on corporate boards, having lived an orderly, comfortable executive life.`,
    metrics: { fulfillment: 95, stability: 82, novelty: 88, connection: 86 },
  });

  // Chapter 6: The Panoramic Vista
  aEvents.push({
    id: `evt-a-${milestoneAges[5]}-peace`,
    title: 'The Sheltered Harbor of Corporate Peace',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Sheltered Hearth',
    description: `At age ${milestoneAges[5]}, looking back across a lifetime of steady upward compounding, ${name} feels immense satisfaction. You shielded your family from financial peril, built generational wealth, and walked an honorable, highly respected corporate road.${toneNote}`,
    whatHappened: `A contented retrospective over decades of steady execution, material protection, and peace.`,
    whyItMattered: `Affirmed that choosing safety delivered immense material blessings and uncompromised dignity to your family.`,
    whatChanged: `A profound sense of gratitude for an uncomplicated conscience and quiet hearth.`,
    opportunities: `Enjoying retirement in absolute comfort and mentoring grandchildren in financial wisdom.`,
    challenges: `None remaining—a life defined by steady stewardship and corporate honor.`,
    parallelReflection: `In your alternate path, your name is synonymous with founder daring, having lived a wild, thrilling entrepreneurial saga.`,
    metrics: { fulfillment: 88, stability: 98, novelty: 50, connection: 90 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[5]}-vista`,
    title: 'The Sovereign Builder\'s Monument',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Founder\'s Vista',
    description: `At age ${milestoneAges[5]}, seated in a campus designed by your own architectural choices, ${name} watches hundreds of employees arrive at the company you founded. You stared down near-extinction, proved the cynics wrong, and built an enduring monument to human daring.${toneNote}`,
    whatHappened: `Looked across an enduring enterprise built from a co-working desk and an unshakeable dream at age ${age}.`,
    whyItMattered: `Affirmed that the sleepless nights and terrifying runway crunches produced a magnificent life of total sovereignty.`,
    whatChanged: `An unshakeable, hard-won self-trust that will never fade.`,
    opportunities: `Endowing entrepreneurial chairs and leaving an inspiring precedent for future builders.`,
    challenges: `None remaining—the celebration of an audacious, fearless life fully lived.`,
    parallelReflection: `In your original path, you lived in peace and security, shielded from the terrifying crucibles of company-building.`,
    metrics: { fulfillment: 97, stability: 84, novelty: 90, connection: 88 },
  });

  return {
    realityAEvents: aEvents,
    realityBEvents: bEvents,
    themeA: 'Enterprise leadership, structured career compounding & generational wealth security',
    themeB: 'Autonomous company building, sovereign execution & founder market leadership',
  };
}

// ============================================================================
// ARCHETYPE 4: CREATIVE CALLING / WRITING, MUSIC, ART
// ============================================================================
function buildCreativeCallingArc(ctx: NarrativeContext) {
  const { name, age, milestoneAges, decisionPrompt, alternateDirection, toneNote } = ctx;
  const aEvents: LifeEvent[] = [];
  const bEvents: LifeEvent[] = [];

  // Chapter 1: The Crossroads
  aEvents.push({
    id: `evt-a-${age}-origin`,
    title: 'The Commercial Retainer Signed',
    age: milestoneAges[0],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Commercial Craft',
    description: `At age ${age}, ${name} evaluated "${decisionPrompt}", but chose the pragmatic path: applying creative skills inside an established commercial agency. You retained creative hobbies for nights and weekends while securing a dependable monthly salary and comfortable lifestyle.${toneNote}`,
    whatHappened: `You opted for commercial creative employment over the precarious uncertainty of full-time artistic pursuit.`,
    whyItMattered: `Protected your financial independence while applying your craft toward commercial briefs.`,
    whatChanged: `Your artistic skills were harnessed toward client campaigns, product marketing, and brand strategy.`,
    opportunities: `Working with top commercial directors, mastering high-end digital tools, and steady financial stability.`,
    challenges: `The quiet frustration of compromising your personal artistic vision for client committee approvals.`,
    parallelReflection: `In your alternate path, you moved into a bare studio, committed to your art full-time, and lived off modest savings.`,
    metrics: { fulfillment: 68, stability: 92, novelty: 46, connection: 78 },
  });

  bEvents.push({
    id: `evt-b-${age}-divergence`,
    title: 'The Solitary Studio & The Blank Page',
    age: milestoneAges[0],
    category: 'creative',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Blank Page Vow',
    description: `At age ${age}, ${name} surrendered commercial safety to commit: "${alternateDirection}". You leased a small studio, committed eight uninterrupted hours each day to your craft, and embraced the austere beauty of creative solitude.${toneNote}`,
    whatHappened: `You stepped away from commercial work to dedicate yourself completely to personal artistic creation.`,
    whyItMattered: `Prioritized authentic creative expression over material comfort and external prestige.`,
    whatChanged: `Your daily schedule became self-governed; you answered only to the demands of your emerging body of work.`,
    opportunities: `Unfiltered artistic discovery, deep uninterrupted focus, and developing a distinctive creative voice.`,
    challenges: `Acute bouts of creative self-doubt and the stark anxiety of a depleting bank account.`,
    parallelReflection: `In your original path, you worked in a bustling agency office, enjoying steady client retainers and company perks.`,
    metrics: { fulfillment: 86, stability: 42, novelty: 96, connection: 60 },
  });

  // Chapter 2: The Early Crucible
  aEvents.push({
    id: `evt-a-${milestoneAges[1]}-compound`,
    title: 'Creative Director at Commercial Agency',
    age: milestoneAges[1],
    category: 'career',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Agency Ascent',
    description: `At age ${milestoneAges[1]}, ${name} is promoted to Creative Director. You lead high-budget campaigns for multinational brands, win prestigious industry advertising awards, and enjoy high esteem in the design world.${toneNote}`,
    whatHappened: `Rose to agency leadership, mastering the translation of creativity into commercial value.`,
    whyItMattered: `Established professional credibility and secured high compounding executive compensation.`,
    whatChanged: `You manage a team of junior designers and writers, shaping major consumer brand identities.`,
    opportunities: `Judging international advertising festivals and directing multi-million-dollar commercial campaigns.`,
    challenges: `Realizing you are too exhausted in the evenings to write or paint your own original work.`,
    parallelReflection: `In your alternate path, you are mailing manuscripts and portfolio submissions, facing stacks of polite rejection letters.`,
    metrics: { fulfillment: 72, stability: 93, novelty: 50, connection: 82 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[1]}-crucible`,
    title: 'The Rejection Letters & The Breakthrough Manuscript',
    age: milestoneAges[1],
    category: 'creative',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Rejection Crucible',
    description: `At age ${milestoneAges[1]}, after sixteen rejection letters from galleries and publishers, ${name} completes an uncompromising original work. A boutique publisher/gallery signs you with passionate conviction, recognizing a rare, authentic voice.${toneNote}`,
    whatHappened: `Weathered agonizing rejection to produce an original masterwork that broke through to public acclaim.`,
    whyItMattered: `Proved that your sacrifices in solitude created something genuine, moving, and culturally resonant.`,
    whatChanged: `You transitioned from an unproven aspiring creator to a published, recognized artist.`,
    opportunities: `Book tours, gallery residencies, and critical coverage in premier literary and art reviews.`,
    challenges: `Navigating the strange emotional transition from pure private craft to public scrutiny.`,
    parallelReflection: `In your original path, you won an industry advertising trophy and bought a stylish downtown condo.`,
    metrics: { fulfillment: 91, stability: 52, novelty: 94, connection: 68 },
  });

  // Chapter 3: Distinctive Contribution
  aEvents.push({
    id: `evt-a-${milestoneAges[2]}-anchor`,
    title: 'Agency Partner & Executive Balance',
    age: milestoneAges[2],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Agency Partnership',
    description: `At age ${milestoneAges[2]}, ${name} becomes partner in the agency. With high equity and a stable leadership team, you begin carving out three months of annual sabbatical to pursue personal creative projects at leisure.${toneNote}`,
    whatHappened: `Attained agency ownership with the wealth and security to finally pursue personal creative projects.`,
    whyItMattered: `Achieved the long-promised balance between commercial security and creative leisure.`,
    whatChanged: `You can afford the finest studio space, art supplies, and uninterrupted time without financial dread.`,
    opportunities: `Financing independent art projects, mentoring rising creators, and hosting cultural salons.`,
    challenges: `The realization that thirty years of commercial habits are hard to unlearn when facing a canvas.`,
    parallelReflection: `In your alternate path, you have published three acclaimed books and won a landmark literary fellowship.`,
    metrics: { fulfillment: 76, stability: 96, novelty: 52, connection: 86 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[2]}-sovereign`,
    title: 'The Landmark Body of Work & Critical Acclaim',
    age: milestoneAges[2],
    category: 'creative',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Cultural Footprint',
    description: `At age ${milestoneAges[2]}, ${name}'s third major release is awarded a prestigious national arts fellowship. Your work is translated into fourteen languages, studied in university seminars, and fiercely championed by a passionate global audience.${toneNote}`,
    whatHappened: `Established an indelible cultural reputation through an authentic, uncompromising body of work.`,
    whyItMattered: `Proved that pure dedication to art can compound into permanent cultural immortality.`,
    whatChanged: `You are invited to international residencies and literary festivals as a leading voice of your generation.`,
    opportunities: `Complete artistic autonomy; publishers and patrons fund your projects without creative interference.`,
    challenges: `Protecting your creative sanctuary from fame, demanding press cycles, and external expectations.`,
    parallelReflection: `In your original path, you are an agency partner earning ten times the royalties while handling client pitches.`,
    metrics: { fulfillment: 94, stability: 68, novelty: 90, connection: 78 },
  });

  // Chapter 4: The Pivot / Stress Test
  aEvents.push({
    id: `evt-a-${milestoneAges[3]}-reckoning`,
    title: 'The Patron\'s Studio & The Private Notebooks',
    age: milestoneAges[3],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Patron\'s Canvas',
    description: `At age ${milestoneAges[3]}, in a private studio funded by agency dividends, ${name} paints and writes quietly on weekends. Your work is deeply personal, shown only to intimate friends, free from the ruthless commercialism of the art world.${toneNote}`,
    whatHappened: `Cultivated a pure, uncorrupted private creative sanctuary insulated by commercial wealth.`,
    whyItMattered: `Kept your art sacred and personal, never having to sell it to pay for rent or groceries.`,
    whatChanged: `Creative work became an intimate spiritual refuge rather than a stressful professional struggle.`,
    opportunities: `Sponsoring emerging young artists and funding public arts education in your city.`,
    challenges: `Accepting that your work will likely never enter the public cultural canon.`,
    parallelReflection: `In your alternate path, your novel is being adapted for cinema while you wrestle with intense creative expectations.`,
    metrics: { fulfillment: 78, stability: 94, novelty: 50, connection: 84 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[3]}-reinvention`,
    title: 'The Mid-Career Reinvention & The Masterwork',
    age: milestoneAges[3],
    category: 'creative',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Masterwork Crucible',
    description: `At age ${milestoneAges[3]}, refusing to repeat the formula of your early successes, ${name} embarks on a radical aesthetic departure. Wrestling with complex themes for five years, you unveil a magnum opus that redefines your entire discipline.${toneNote}`,
    whatHappened: `Bravely risked your critical reputation to explore a radical, transformative creative territory.`,
    whyItMattered: `Proved you were an authentic artist constantly evolving rather than a commercial performer resting on laurels.`,
    whatChanged: `Your craft achieved profound emotional and technical maturity, astonishing both critics and readers.`,
    opportunities: `International retrospective exhibitions and honorary doctorates in fine arts.`,
    challenges: `The exhaustion of pouring your deepest emotional depths into an all-consuming five-year work.`,
    parallelReflection: `In your original path, you retired from the agency to spend peaceful days painting in a country retreat.`,
    metrics: { fulfillment: 92, stability: 72, novelty: 93, connection: 80 },
  });

  // Chapter 5: Synthesis
  aEvents.push({
    id: `evt-a-${milestoneAges[4]}-legacy`,
    title: 'The Cultural Philanthropist & Benefactor',
    age: milestoneAges[4],
    category: 'relationship',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Arts Benefactor',
    description: `At age ${milestoneAges[4]}, ${name} establishes an endowment providing grants to young writers and painters. Respected as both a savvy business leader and a sensitive patron of the arts, you foster an entire generation of creative voices.${toneNote}`,
    whatHappened: `Used accumulated agency wealth to build an enduring institutional haven for emerging artists.`,
    whyItMattered: `Transformed commercial success into cultural empowerment for generations of creators.`,
    whatChanged: `Your legacy is woven into the lives of dozens of creators whose debuts you funded.`,
    opportunities: `Serving on the board of national museums and publishing anthologies of sponsored talent.`,
    challenges: `None remaining—a balanced life of stewardship, security, and cultural generosity.`,
    parallelReflection: `In your alternate path, you are delivering keynote addresses at the Swedish Academy or Venice Biennale.`,
    metrics: { fulfillment: 85, stability: 96, novelty: 54, connection: 90 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[4]}-polymath`,
    title: 'The Master\'s Studio & Lifelong Residency',
    age: milestoneAges[4],
    category: 'creative',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Living Canon',
    description: `At age ${milestoneAges[4]}, ${name} presides over an internationally celebrated studio. You mentor a select circle of brilliant apprentices, having built a body of work that will outlive the century and define this era's creative spirit.${toneNote}`,
    whatHappened: `Entered the living cultural canon; your work is revered worldwide for truth, beauty, and emotional depth.`,
    whyItMattered: `Realized the supreme promise of the courageous leap taken at age ${age}.`,
    whatChanged: `You enjoy absolute artistic peace, unswayed by fads or commercial pressures.`,
    opportunities: `Directing independent artistic residencies and curating historical retrospectives.`,
    challenges: `The physical frailty of aging hands while the creative imagination remains as fiery as youth.`,
    parallelReflection: `In your original path, you lived in luxury and sponsored other artists' exhibitions.`,
    metrics: { fulfillment: 96, stability: 82, novelty: 86, connection: 86 },
  });

  // Chapter 6: The Panoramic Vista
  aEvents.push({
    id: `evt-a-${milestoneAges[5]}-peace`,
    title: 'The Peaceful Evening in the Sunlit Studio',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Quiet Sanctuary',
    description: `At age ${milestoneAges[5]}, seated in your private library with family and close friends, ${name} looks across the years with deep warmth. You chose protection, balance, and quiet craft, living with dignity and providing generously for everyone you loved.${toneNote}`,
    whatHappened: `A serene retrospective over a life of security, balance, and uncompromised family protection.`,
    whyItMattered: `Affirmed that choosing a balanced life was a profound, honorable, and deeply loving path.`,
    whatChanged: `Profound peace with the choices you made; gratitude for a warm hearth and loyal bonds.`,
    opportunities: `Enjoying quiet retirement, reading, and leaving financial security to your heirs.`,
    challenges: `None remaining—a life defined by love, stewardship, and personal peace.`,
    parallelReflection: `In your alternate path, your books line library shelves across the world, having traded financial ease for creative immortality.`,
    metrics: { fulfillment: 89, stability: 98, novelty: 50, connection: 94 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[5]}-vista`,
    title: 'The Permanent Cultural Monument',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Immortal Page',
    description: `At age ${milestoneAges[5]}, looking across shelves holding editions of your life's work in dozens of languages, ${name} marvels at the world born from that quiet studio at age ${age}. You answered the calling, endured the solitude, and left something timeless for humanity.${toneNote}`,
    whatHappened: `Celebrated an immortal cultural legacy born of the radical courage to pursue art whole-heartedly at age ${age}.`,
    whyItMattered: `Proved that true artistic commitment can transcend mortal life and touch generations of human souls.`,
    whatChanged: `A transcendent, radiant gratitude for the young artist who dared to face the blank page without fear.`,
    opportunities: `Leaving an eternal body of work to inspire generations of future searchers.`,
    challenges: `None remaining—the triumphant completion of a consecrated creative life.`,
    parallelReflection: `In your original path, you lived in comfort, shielded from the terrifying solitude of the blank canvas.`,
    metrics: { fulfillment: 98, stability: 84, novelty: 88, connection: 90 },
  });

  return {
    realityAEvents: aEvents,
    realityBEvents: bEvents,
    themeA: 'Commercial creative mastery, agency leadership & patron stewardship',
    themeB: 'Autonomous artistic devotion, cultural resonance & permanent creative legacy',
  };
}

// ============================================================================
// ARCHETYPE 5: GENERAL CAREER PIVOT (ADAPTIVE FALLBACK)
// ============================================================================
function buildCareerPivotArc(ctx: NarrativeContext) {
  const { name, age, milestoneAges, decisionPrompt, alternateDirection, toneNote, situationLabel } = ctx;
  const aEvents: LifeEvent[] = [];
  const bEvents: LifeEvent[] = [];

  // Chapter 1: The Crossroads
  aEvents.push({
    id: `evt-a-${age}-origin`,
    title: 'The Grounded Continuity',
    age: milestoneAges[0],
    category: 'origin',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Anchored Continuity',
    description: `At age ${age}, ${name} evaluated "${decisionPrompt}", but chose to remain grounded in current coordinates as someone ${situationLabel}. You committed deeper focus to existing foundations, mastering the nuances of the established path.${toneNote}`,
    whatHappened: `You considered making a major divergence, but decided the known path was worth steady cultivation.`,
    whyItMattered: `Protected your existing professional relationships, financial continuity, and social roots.`,
    whatChanged: `Daily routines solidified into an orderly, compounding cadence.`,
    opportunities: `Deepening mentorship and institutional credibility within your familiar domain.`,
    challenges: `Wrestling with the quiet question of what might have happened on the unchosen road.`,
    parallelReflection: `In your alternate story, you took the leap into "${alternateDirection}", bidding farewell to familiar routines.`,
    metrics: { fulfillment: 70, stability: 90, novelty: 44, connection: 78 },
  });

  bEvents.push({
    id: `evt-b-${age}-divergence`,
    title: 'The Great Divergence',
    age: milestoneAges[0],
    category: 'origin',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 1,
    chapterTitle: 'The Leap Across the Threshold',
    description: `At age ${age}, ${name} crossed the threshold: "${alternateDirection}". You cut lingering safety ties, embraced uncertainty, and began constructing an entirely different life architecture.${toneNote}`,
    whatHappened: `You stepped away from the expected route and committed whole-heartedly to "${alternateDirection}".`,
    whyItMattered: `Marked the definitive moment where your life diverged from conventional expectations into self-directed territory.`,
    whatChanged: `Everything from your morning routine to your peer circle shifted toward this new frontier.`,
    opportunities: `Radical creative freedom, rapid learning curves, and unscripted serendipity.`,
    challenges: `Loss of institutional safety nets and the friction of proving a thesis from scratch.`,
    parallelReflection: `In your original path, you chose the known stability of continuing as someone ${situationLabel}.`,
    metrics: { fulfillment: 82, stability: 46, novelty: 95, connection: 64 },
  });

  // Chapter 2: The Early Crucible
  aEvents.push({
    id: `evt-a-${milestoneAges[1]}-compound`,
    title: 'The Compounding Rhythm',
    age: milestoneAges[1],
    category: 'career',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Compounding Cadence',
    description: `Several seasons into the continuous trajectory, ${name} experiences the quiet power of steady compounding. Familiar colleagues trust your judgment, and your daily operating rhythm achieves reliable equilibrium.${toneNote}`,
    whatHappened: `Your mastery over the current domain deepened, earning the quiet respect of senior peers.`,
    whyItMattered: `Consistency over time established you as an indispensable pillar in your community.`,
    whatChanged: `Less cognitive friction in daily work; higher predictability and material comfort.`,
    opportunities: `Advancement into trusted leadership and structured mentorship responsibilities.`,
    challenges: `Combating subtle creative complacency as days follow familiar scripts.`,
    parallelReflection: `In your alternate path, you are working late into the night navigating the steep learning curve of your new direction.`,
    metrics: { fulfillment: 73, stability: 92, novelty: 46, connection: 80 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[1]}-crucible`,
    title: 'The First Frontier Milestone',
    age: milestoneAges[1],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 2,
    chapterTitle: 'The Early Crucible',
    description: `Entering this chapter diverging toward "${alternateDirection}", the early novelty gives way to genuine grit. ${name} navigates unforeseen logistics, learns hard lessons in self-reliance, and celebrates the first unexpected breakthrough.${toneNote}`,
    whatHappened: `You weathered the initial shock of starting over and shipped your first genuine milestone.`,
    whyItMattered: `Proved to yourself that the decision was viable outside of theoretical daydreams.`,
    whatChanged: `Built genuine grit; learned to operate effectively through ambiguity and lean resources.`,
    opportunities: `Forming alliances with fellow pioneers who respect bold initiative.`,
    challenges: `Managing intermittent imposter syndrome and volatile financial fluctuations.`,
    parallelReflection: `In your original path, your days carry predictable order and steady institutional validation.`,
    metrics: { fulfillment: 86, stability: 54, novelty: 91, connection: 68 },
  });

  // Chapter 3: Distinctive Contribution
  aEvents.push({
    id: `evt-a-${milestoneAges[2]}-anchor`,
    title: 'Tenured Mastery & Deep Roots',
    age: milestoneAges[2],
    category: 'relationship',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Anchor of Experience',
    description: `At age ${milestoneAges[2]}, ${name} is considered an authority within the established domain. You mentor incoming talent, command stable resources, and enjoy a warm, predictable community network.${toneNote}`,
    whatHappened: `You stepped into respected tenure, backed by years of accumulated institutional trust.`,
    whyItMattered: `You became someone younger colleagues seek out for guidance in times of uncertainty.`,
    whatChanged: `Your decisions carry organizational weight and long-term security.`,
    opportunities: `Directing resources toward lasting structural improvements that outlast individuals.`,
    challenges: `Navigating institutional inertia when you want to experiment quickly.`,
    parallelReflection: `In your alternate path, you are sharing lessons from the unconventional road, living without institutional safety nets.`,
    metrics: { fulfillment: 76, stability: 94, novelty: 48, connection: 84 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[2]}-sovereign`,
    title: 'The Distinctive Contribution',
    age: milestoneAges[2],
    category: 'creative',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 3,
    chapterTitle: 'The Breakthrough Contribution',
    description: `At age ${milestoneAges[2]}, the alternate bet proves its viability. Having committed to "${alternateDirection}", ${name} forges alliances with a diverse circle of iconoclasts and unveils a distinctive contribution that surprises skeptics.${toneNote}`,
    whatHappened: `The alternate direction bore fruit: an unconventional breakthrough gained widespread recognition.`,
    whyItMattered: `Validated the sacrifice of leaving the standard placement behind.`,
    whatChanged: `You transitioned from an unproven experimenter to an authority in your niche.`,
    opportunities: `Keynote invitations, cross-border partnerships, and absolute creative sovereignty.`,
    challenges: `A sudden crossroads tests whether to protect this autonomy or scale up.`,
    parallelReflection: `In your original path, you are enjoying the deep respect and predictability of a high-tenure veteran.`,
    metrics: { fulfillment: 90, stability: 66, novelty: 88, connection: 76 },
  });

  // Chapter 4: The Pivot / Stress Test
  aEvents.push({
    id: `evt-a-${milestoneAges[3]}-reckoning`,
    title: 'The Quiet Reckoning',
    age: milestoneAges[3],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Quiet Introspection',
    description: `At age ${milestoneAges[3]}, a structural shift in your field prompts an internal reckoning. With high prestige and material security secured, ${name} spends quiet evenings reflecting on whether the safe path left certain creative fires unlit.${toneNote}`,
    whatHappened: `A structural shift in your field prompted introspection on what true fulfillment means to you.`,
    whyItMattered: `Forced you to separate external prestige from internal creative satisfaction.`,
    whatChanged: `Began seeking deeper personal hobbies, writing, or community work outside the office.`,
    opportunities: `Using financial insulation to sponsor meaningful local causes.`,
    challenges: `Overcoming the subtle melancholy of having chosen security over uncalculated wonder.`,
    parallelReflection: `In your alternate path, you are navigating volatile waters, having honed the instinct to survive and adapt without corporate guarantees.`,
    metrics: { fulfillment: 74, stability: 92, novelty: 46, connection: 82 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[3]}-reinvention`,
    title: 'The Tempest & The Agile Adaptation',
    age: milestoneAges[3],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: false,
    chapterNumber: 4,
    chapterTitle: 'The Unforeseen Pivot',
    description: `At age ${milestoneAges[3]}, a sudden macroeconomic or personal tremor strikes your independent trajectory. Because ${name} built resilience from the ground up, you pivot with agile grace, uncovering a second-order opportunity that others missed.${toneNote}`,
    whatHappened: `A major turbulence forced a rapid strategic evolution, which you handled with seasoned composure.`,
    whyItMattered: `Proved that your real asset was never a specific project, but your capacity to adapt.`,
    whatChanged: `Discarded obsolete assumptions and forged a leaner, more resilient operating rhythm.`,
    opportunities: `Opening up entirely unexpected domains that traditional peers never encounter.`,
    challenges: `The emotional exhaustion of continuous reinvention without corporate guarantees.`,
    parallelReflection: `In your original path, you are financially insulated from the storm, though occasionally wondering what radical risk feels like.`,
    metrics: { fulfillment: 88, stability: 64, novelty: 91, connection: 80 },
  });

  // Chapter 5: Synthesis
  aEvents.push({
    id: `evt-a-${milestoneAges[4]}-legacy`,
    title: 'The Coherent Landscape',
    age: milestoneAges[4],
    category: 'career',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Enduring Landmark',
    description: `At age ${milestoneAges[4]}, ${name} oversees significant collective initiatives. You have shaped policies, supported families, and cultivated lifelong bonds that have weathered decades together in one coherent landscape.${toneNote}`,
    whatHappened: `Decades of unbroken cultivation created an enduring, trustworthy legacy.`,
    whyItMattered: `You provided dependable stability not just for yourself, but for colleagues, partners, and family.`,
    whatChanged: `Your name is synonymous with integrity, competence, and reliability.`,
    opportunities: `Architecting multi-decade initiatives and passing on wisdom to rising leaders.`,
    challenges: `Letting go of the reins and preparing succession for the next era.`,
    parallelReflection: `In your alternate path, your portfolio spans diverse landscapes and international chapters you never dreamed of at ${age}.`,
    metrics: { fulfillment: 82, stability: 95, novelty: 52, connection: 88 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[4]}-polymath`,
    title: 'The Polymath Tapestry',
    age: milestoneAges[4],
    category: 'discovery',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 5,
    chapterTitle: 'The Synthesized Voice',
    description: `At age ${milestoneAges[4]}, the disparate threads of your alternate journey weave into a singular voice. Inspired by "${alternateDirection}", ${name} merges unexpected disciplines, mentoring a new generation eager to carve their own unorthodox paths.${toneNote}`,
    whatHappened: `The various chapters of your independent voyage synthesized into an authentic, holistic body of work.`,
    whyItMattered: `Demonstrated that an unconventional life can compound into immense wisdom and originality.`,
    whatChanged: `You no longer compare yourself to conventional ladders; your metrics are purely internal.`,
    opportunities: `Directing your own residency, foundation, or sovereign creative practice.`,
    challenges: `Balancing widespread demand for your perspective with the need for quiet creative space.`,
    parallelReflection: `In your original path, your influence is concentrated in one domain, backed by a lifetime of institutional capital.`,
    metrics: { fulfillment: 93, stability: 76, novelty: 86, connection: 84 },
  });

  // Chapter 6: The Panoramic Vista
  aEvents.push({
    id: `evt-a-${milestoneAges[5]}-peace`,
    title: 'The Calm Horizon of Cultivation',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-a',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Settled Vantage',
    description: `At age ${milestoneAges[5]}, looking back across the years, ${name} feels the profound peace of a life dedicated to steady cultivation. You left few things to chance, protected the people you love, and became a pillar of reliability.${toneNote}`,
    whatHappened: `A reflective vantage over a life of loyalty, protection, and steady cultivation.`,
    whyItMattered: `You proved the quiet power of honoring commitments and standing by your foundations.`,
    whatChanged: `Profound gratitude for a peaceful hearth, intact bonds, and an uncomplicated conscience.`,
    opportunities: `Enjoying the fruit of decades of compounding security with loved ones.`,
    challenges: `None remaining—a settled peace with the life you chose to live.`,
    parallelReflection: `In your alternate path, your memory albums contain faces, skylines, and projects that only exist because you took the leap.`,
    metrics: { fulfillment: 88, stability: 96, novelty: 50, connection: 92 },
  });

  bEvents.push({
    id: `evt-b-${milestoneAges[5]}-vista`,
    title: 'The Panoramic Vista',
    age: milestoneAges[5],
    category: 'existential',
    realityType: 'reality-b',
    isMajor: true,
    chapterNumber: 6,
    chapterTitle: 'The Panoramic Horizon',
    description: `At age ${milestoneAges[5]}, seated in a space born of your own choices, ${name} marvels at how a single turning point at age ${age} branched into an entirely distinct cosmos of relationships, memories, and unexpected adventures.${toneNote}`,
    whatHappened: `A retrospective gaze over the extraordinary universe created by trusting your instinct at age ${age}.`,
    whyItMattered: `Affirmed that stepping away from the default path opened a life rich in color and authenticity.`,
    whatChanged: `A deep, unshakable gratitude for the courage of your younger self.`,
    opportunities: `Leaving an inspiring precedent for anyone wrestling with their own crossroads.`,
    challenges: `None remaining—a celebration of an unscripted, deeply lived alternate life.`,
    parallelReflection: `In your original path, your life was simpler, profoundly stable, and free from the turbulence of chronic reinvention.`,
    metrics: { fulfillment: 96, stability: 78, novelty: 89, connection: 86 },
  });

  return {
    realityAEvents: aEvents,
    realityBEvents: bEvents,
    themeA: 'Continuous compounding, institutional mastery & steady social grounding',
    themeB: 'Divergent sovereignty, high novelty & creative self-determination',
  };
}
