/**
 * THE OTHER CHOICE — Multiverse Branching Engine
 * Pure local TypeScript engine for creating, managing, and navigating
 * multiple branching life continuations from existing timelines.
 */

import { 
  SimulationResult, 
  TimelineBranch, 
  BranchDecision, 
  BranchDecisionPoint, 
  LifeEvent, 
  OnboardingData, 
  LifeTimeline,
  BranchComparisonData
} from './types';

/**
 * Creates the initial root branch for Reality B.
 */
export function createRootBranch(realityB: LifeTimeline, user: OnboardingData): TimelineBranch {
  // Ensure pivotal events in Reality B have branch decision points attached
  const enrichedEvents = attachDecisionPointsToEvents(realityB.events, user);

  return {
    id: 'root-b',
    name: 'Your alternate path',
    shortLabel: 'Alternate Path',
    theme: realityB.theme,
    colorAccent: '#D9A66F',
    parentBranchId: null,
    parentEventId: null,
    branchCreationAge: user.currentAge,
    decisionPrompt: user.decisionPrompt,
    ancestorBranchIds: [],
    events: enrichedEvents,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Attaches contextual second-choice decision points to pivotal events in a timeline.
 * Supports successive nested branching (Root B -> B.1 -> B.1.1).
 */
export function attachDecisionPointsToEvents(events: LifeEvent[], user: OnboardingData): LifeEvent[] {
  return events.map((event, index) => {
    // Pivotal milestones: milestone 2 (e.g. index 2), milestone 3 (index 3), or milestone 4 (index 4)
    // Only attach if event does not already have a decision point and is not itself the divergence point
    const isPivotalEvent = (index === 2 || index === 3 || index === 4);
    if (isPivotalEvent && !event.branchDecisionPoint && !event.divergenceContext) {
      const decisionPoint = generateDecisionPointForEvent(event, user);
      return {
        ...event,
        branchDecisionPoint: decisionPoint,
      };
    }
    return event;
  });
}

/**
 * Generates 3 meaningful, contextual choices for an event based on situation & theme.
 */
export function generateDecisionPointForEvent(event: LifeEvent, user: OnboardingData): BranchDecisionPoint {
  const promptLower = (user.decisionPrompt + ' ' + user.alternateDirection + ' ' + event.title + ' ' + event.description).toLowerCase();
  const isComfortZone = 
    promptLower.includes('comfort zone') || 
    promptLower.includes('comfortable zone') || 
    promptLower.includes("don't go") || 
    promptLower.includes("doesn't leave") || 
    promptLower.includes("don't leave") || 
    promptLower.includes('stay safe') || 
    promptLower.includes('stay home') ||
    promptLower.includes('sanctuary') ||
    promptLower.includes('gentle rhythm');
  const isBusinessOrStartup = promptLower.includes('startup') || promptLower.includes('business') || promptLower.includes('company') || promptLower.includes('founder') || promptLower.includes('tech');
  const isRelocation = promptLower.includes('city') || promptLower.includes('move') || promptLower.includes('country') || promptLower.includes('abroad') || promptLower.includes('tokyo') || promptLower.includes('berlin');
  const isCreativeOrPassion = promptLower.includes('passion') || promptLower.includes('art') || promptLower.includes('creative') || promptLower.includes('music') || promptLower.includes('studio');

  if (isComfortZone) {
    return {
      eventId: event.id,
      age: event.age,
      situationContext: `At age ${event.age}, life in your comfort zone is deeply peaceful and grounded, but a crossroads arrives: an external offer tempts you with prestige and status if you agree to leave your peaceful sanctuary.`,
      promptQuestion: 'How will you navigate this crossroads?',
      options: [
        {
          id: `opt-${event.id}-protect-peace`,
          title: 'Protect your peace and sanctuary',
          category: 'existential',
          description: 'Politely decline the offer. Reaffirm your commitment to low-stress living, personal relationships, and everyday contentment.',
          consequences: 'Zero burnout, uninterrupted emotional equilibrium, and complete freedom from corporate politics.',
          projectedShift: 'Grounded contentment, inner peace, and unhurried living.',
        },
        {
          id: `opt-${event.id}-gentle-craft`,
          title: 'Cultivate a gentle local craft or hobby',
          category: 'creative',
          description: 'Keep your peaceful living arrangements while dedicating quiet evenings to gardening, writing, or artisanal craftsmanship.',
          consequences: 'Enriches your everyday routine without risking your financial security or peace of mind.',
          projectedShift: 'Balanced creativity, gentle self-expression, and zero financial vulnerability.',
        },
        {
          id: `opt-${event.id}-venture-out`,
          title: 'Venture out into the wider world',
          category: 'discovery',
          description: 'Decide that having rested in your comfort zone for years, you are now recharged and ready to experience the wild unknown.',
          consequences: 'Trading serenity for intense ambition and steep learning curves, testing your limits in a larger arena.',
          projectedShift: 'Bold reinvention, high ambition, and emergent horizons.',
        },
      ],
    };
  }

  if (isBusinessOrStartup) {
    return {
      eventId: event.id,
      age: event.age,
      situationContext: `At age ${event.age}, your venture encounters a severe operational and financial crucible: runway has contracted, co-founder alignment is tested, and the current business model requires radical reinvention.`,
      promptQuestion: 'How do you respond to the enterprise crisis?',
      options: [
        {
          id: `opt-${event.id}-rebuild`,
          title: 'Rebuild the startup',
          category: 'career',
          description: 'Refuse liquidation. Cut burn to the bone, renegotiate terms, and lead a focused product turnaround.',
          consequences: 'Severe short-term financial austerity, acute personal stress, but retains full founder equity and opens the door to sustainable resilience.',
          projectedShift: 'Autonomous persistence, high operational grit, non-linear recovery.',
        },
        {
          id: `opt-${event.id}-accept-job`,
          title: 'Accept a software engineering job',
          category: 'career',
          description: 'Wind down the venture responsibly and transition into a senior engineering or leadership role at an established organization.',
          consequences: 'Immediate financial equilibrium, structured work rhythms, and access to planetary-scale systems at the expense of sovereign autonomy.',
          projectedShift: 'Institutional compounding, predictable wealth accumulation, technical scale.',
        },
        {
          id: `opt-${event.id}-move-abroad`,
          title: 'Move abroad and start again',
          category: 'relocation',
          description: 'Take the hard-earned lessons from the venture, pack your essentials, and relocate to an international tech enclave to begin fresh.',
          consequences: 'Navigating unfamiliar immigration and social environments, starting from zero, but igniting serendipitous global partnerships.',
          projectedShift: 'Radical geographical rebirth, global networks, cross-cultural reinvention.',
        },
      ],
    };
  }

  if (isCreativeOrPassion) {
    return {
      eventId: event.id,
      age: event.age,
      situationContext: `At age ${event.age}, commercial reality collides with artistic integrity: a major commercial patron offers lucrative funding, but demands restrictive compromises on your creative direction.`,
      promptQuestion: 'Which path defines your creative destiny?',
      options: [
        {
          id: `opt-${event.id}-independent-studio`,
          title: 'Protect independent sovereignty',
          category: 'creative',
          description: 'Reject the patron offer. Build an open patron-supported studio and shoulder raw commercial uncertainty to protect pure creative voice.',
          consequences: 'Unpredictable cash flow, lean studio operations, but complete artistic sovereignty and deeply loyal direct community.',
          projectedShift: 'Pure creative freedom, grassroots patrons, artisanal mastery.',
        },
        {
          id: `opt-${event.id}-commercial-patron`,
          title: 'Accept commercial patronage',
          category: 'career',
          description: 'Partner with the commercial entity. Leverage substantial production budgets and global distribution while adapting to commercial parameters.',
          consequences: 'Financial comfort, international exhibition scale, but navigating boardrooms and creative compromises.',
          projectedShift: 'Mainstream cultural influence, large-scale budgets, institutional compromise.',
        },
        {
          id: `opt-${event.id}-new-medium`,
          title: 'Pivot into spatial & digital mediums',
          category: 'discovery',
          description: 'Leave traditional gallery channels entirely to pioneer interactive spatial computing, generative installations, and digital acoustics.',
          consequences: 'Steep technical learning curve, skepticism from traditionalists, but unlocking a massive new frontier.',
          projectedShift: 'Technological synthesis, boundary-breaking innovation, multidisciplinary reach.',
        },
      ],
    };
  }

  if (isRelocation) {
    return {
      eventId: event.id,
      age: event.age,
      situationContext: `At age ${event.age}, an existential threshold arrives in your adopted city: a major career anchor concludes, and you must decide whether to permanently anchor roots or redirect your trajectory.`,
      promptQuestion: 'Where does your life belong?',
      options: [
        {
          id: `opt-${event.id}-permanent-roots`,
          title: 'Establish permanent citizenship & roots',
          category: 'relocation',
          description: 'Commit fully to your adoptive country. Buy a home, master the language, and build a lifelong community anchor abroad.',
          consequences: 'Gradual loss of connection with origin homeland, but deep rootedness and cross-cultural synthesis.',
          projectedShift: 'Transnational citizenship, cultural mastery, deep foreign community.',
        },
        {
          id: `opt-${event.id}-return-origin`,
          title: 'Return home with global expertise',
          category: 'origin',
          description: 'Re-enter your native country to establish an international bridge studio, mentoring local talent with foreign perspectives.',
          consequences: 'Reverse culture shock upon return, but reconnecting with family and wielding rare international competitive advantage.',
          projectedShift: 'Repatriation leverage, family reconnection, cultural bridge builder.',
        },
        {
          id: `opt-${event.id}-nomadic-third`,
          title: 'Relocate to a third country',
          category: 'discovery',
          description: 'Embrace permanent wandering. Move to an entirely new continent and continent to construct another unexpected chapter.',
          consequences: 'Perpetual outsider status, lack of deep roots, but unmatched perspective and eternal novelty.',
          projectedShift: 'Global nomadism, endless reinvention, boundaryless horizons.',
        },
      ],
    };
  }

  // General Lifepath Crossroads
  return {
    eventId: event.id,
    age: event.age,
    situationContext: `At age ${event.age}, a major crossroad tests the trajectory of this universe: unforeseen friction prompts a critical reassessment of your priorities, relationships, and long-term commitments.`,
    promptQuestion: 'Which trajectory will redefine this timeline?',
    options: [
      {
        id: `opt-${event.id}-double-down`,
        title: 'Double down on the sovereign path',
        category: 'career',
        description: 'Refuse compromise. Commit deeper resources and energy to the autonomous direction despite current headwinds.',
        consequences: 'Requires intense sacrifice and resilience, but solidifies absolute ownership over your future.',
        projectedShift: 'Uncompromising autonomy, high conviction, resilient mastery.',
      },
      {
        id: `opt-${event.id}-structured-stability`,
        title: 'Integrate into structured stability',
        category: 'career',
        description: 'Pivot toward an established organization or partnership that offers stable infrastructure, mentorship, and collective security.',
        consequences: 'Trading complete autonomy for material peace of mind and institutional leverage.',
        projectedShift: 'Compounding security, institutional resources, balanced living.',
      },
      {
        id: `opt-${event.id}-unconventional-leap`,
        title: 'Make an unconventional radical pivot',
        category: 'discovery',
        description: 'Disregard both existing paths to launch into an entirely unconsidered field, lifestyle, or geographic coordinate.',
        consequences: 'Discarding previous momentum, starting as a beginner again, but discovering unimagined serendipity.',
        projectedShift: 'Radical novelty, beginner mindset, emergent discovery.',
      },
    ],
  };
}

/**
 * Creates a brand new branch from an event in an existing branch.
 */
export function createBranch(params: {
  simulation: SimulationResult;
  parentBranchId: string;
  parentEventId: string;
  decision: BranchDecision;
}): { simulation: SimulationResult; newBranch: TimelineBranch } {
  const { simulation, parentBranchId, parentEventId, decision } = params;

  // Retrieve parent branch
  const parentBranch = simulation.branches[parentBranchId];
  if (!parentBranch) {
    throw new Error(`Parent branch with ID "${parentBranchId}" not found in simulation.`);
  }

  // Find the event from which we are branching
  const branchEventIndex = parentBranch.events.findIndex((e) => e.id === parentEventId);
  if (branchEventIndex === -1) {
    throw new Error(`Event with ID "${parentEventId}" not found in parent branch "${parentBranchId}".`);
  }

  const branchEvent = parentBranch.events[branchEventIndex];
  const branchAge = branchEvent.age;

  // Count existing children of this parent branch to generate a clean short label
  const existingChildren = getBranchChildren(simulation, parentBranchId);
  const childIndex = existingChildren.length + 1;
  const parentLabel = parentBranch.shortLabel || 'B';
  const newShortLabel = parentBranchId === 'root-b' ? `B.${childIndex}` : `${parentLabel}.${childIndex}`;

  // Unique stable branch ID
  const sanitizedTitle = decision.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const newBranchId = `branch-${parentBranchId}-${branchEvent.age}-${sanitizedTitle}-${Date.now().toString(36)}`;

  // Ancestry chain
  const ancestorBranchIds = [...parentBranch.ancestorBranchIds, parentBranchId];

  // 1. Preserve all events before branch age
  const preservedEvents = parentBranch.events
    .slice(0, branchEventIndex + 1)
    .map((evt) => ({ ...evt }));

  // Modify the divergence event in the new branch to celebrate the second choice
  const divergenceEvent = preservedEvents[preservedEvents.length - 1];
  divergenceEvent.divergenceContext = `Second Choice Crossroads: Chosen "${decision.title}". ${decision.description}`;
  divergenceEvent.originBranchId = newBranchId;

  // 2. Generate future continuation events (ages strictly > branchAge)
  const continuationEvents = generateBranchContinuationEvents({
    user: simulation.user,
    parentBranch,
    branchAge,
    decision,
    newBranchId,
  });

  const allBranchEvents = attachDecisionPointsToEvents(
    [...preservedEvents, ...continuationEvents],
    simulation.user
  );

  const newBranch: TimelineBranch = {
    id: newBranchId,
    name: `Branch ${newShortLabel} // ${decision.title}`,
    shortLabel: newShortLabel,
    theme: `${decision.title}: ${decision.projectedShift}`,
    colorAccent: getBranchColorAccent(ancestorBranchIds.length),
    parentBranchId,
    parentEventId,
    branchCreationAge: branchAge,
    decisionPrompt: branchEvent.branchDecisionPoint?.promptQuestion || 'The Second Choice',
    chosenDecision: decision,
    ancestorBranchIds,
    events: allBranchEvents,
    createdAt: new Date().toISOString(),
  };

  // Immutably update simulation
  const updatedSimulation: SimulationResult = {
    ...simulation,
    branches: {
      ...simulation.branches,
      [newBranchId]: newBranch,
    },
    activeBranchId: newBranchId,
  };

  return { simulation: updatedSimulation, newBranch };
}

/**
 * Color variations for successive branch depths, strictly keeping within
 * the restrained warm amber/gold aesthetic.
 */
function getBranchColorAccent(depth: number): string {
  const accents = [
    '#F4B978', // Root alternate amber
    '#EAA75D', // Depth 1: warm golden amber
    '#E29648', // Depth 2: deep bronze amber
    '#D88836', // Depth 3: rich ochre
  ];
  return accents[depth % accents.length];
}

/**
 * Generates coherent fictional continuation events following the branch decision.
 * Synchronizes ages directly from the parent branch to preserve the user's chosen horizon.
 */
function generateBranchContinuationEvents(params: {
  user: OnboardingData;
  parentBranch: TimelineBranch;
  branchAge: number;
  decision: BranchDecision;
  newBranchId: string;
}): LifeEvent[] {
  const { user, parentBranch, branchAge, decision, newBranchId } = params;
  const name = user.displayName.trim() || 'Traveler';

  // Synchronize milestone ages strictly from parent branch events that occur after branchAge
  const parentFutureEvents = parentBranch.events.filter((e) => e.age > branchAge);
  let futureAges = parentFutureEvents.map((e) => e.age);
  if (futureAges.length === 0) {
    futureAges = [branchAge + 3, branchAge + 7];
  }

  const continuationEvents: LifeEvent[] = [];

  const decisionLower = (decision.title + ' ' + decision.description + ' ' + (decision.projectedShift || '')).toLowerCase();
  const isRebuilding = decisionLower.includes('rebuild') || decisionLower.includes('sovereign') || decisionLower.includes('startup') || decisionLower.includes('venture') || decisionLower.includes('founder');
  const isJobOrCorporate = decisionLower.includes('job') || decisionLower.includes('structured') || decisionLower.includes('patron') || decisionLower.includes('corporate') || decisionLower.includes('institution');
  const isAbroadOrNomadic = decisionLower.includes('abroad') || decisionLower.includes('relocat') || decisionLower.includes('nomad') || decisionLower.includes('country') || decisionLower.includes('citizenship') || decisionLower.includes('foreign');
  const isCreative = decisionLower.includes('art') || decisionLower.includes('creative') || decisionLower.includes('studio') || decisionLower.includes('medium') || decisionLower.includes('novel') || decisionLower.includes('music');

  const baseChapterIndex = parentBranch.events.filter((e) => e.age <= branchAge).length + 1;

  futureAges.forEach((age, index) => {
    let title = '';
    let description = '';
    let category = decision.category;
    let parallelEcho = '';
    let whatHappened = '';
    let whyItMattered = '';
    let whatChanged = '';
    let opportunities = decision.projectedShift || 'Divergent personal trajectory and new horizons.';
    let challenges = decision.consequences || 'Navigating the unknown consequences of this choice.';
    const isMajor = index === 0 || index === futureAges.length - 1;

    if (isRebuilding) {
      if (index === 0) {
        title = 'The Lean Turnaround & Re-Architecture';
        description = `At age ${age}, having chosen "${decision.title}", ${name} navigates the grueling crucible of reconstruction. Operating on lean personal reserves and refusing liquidation, you strip away unneeded complexity, renegotiate key relationships, and achieve the first cash-flow positive milestone. The sheer friction of staying in the game instills an ironclad operational calm.`;
        parallelEcho = `In the parent timeline, your path unfolded without this crucible of near-extinction and rebuilding.`;
        whatHappened = `Having committed to "${decision.title}", you navigated intense operational discipline to rebuild momentum from the ground up.`;
        whyItMattered = `Facing commercial vulnerability head-on transformed your posture from tentative experimenter to battle-tested architect.`;
        whatChanged = `Vanity metrics were discarded for cash flow resilience, smaller trusted circles, and unshakeable self-reliance.`;
        opportunities = 'Unbroken equity ownership, battle-tested operational grit, and a loyal core cohort.';
        challenges = 'Severe personal stress, financial austerity, and relentless weekly problem-solving.';
        category = 'career';
      } else if (index === 1) {
        title = 'Autonomous Enterprise Matures';
        description = `At age ${age}, the rebuilt venture achieves genuine market sovereignty. Having stared down near-extinction at age ${branchAge}, ${name} has built an unshakeable operational playbook. You command deep respect within the industry, refusing predatory buyouts in favor of durable independence and creative freedom.`;
        parallelEcho = `In Reality A, you were navigating institutional hierarchy; here, you answer solely to your chosen standards.`;
        whatHappened = `The turnaround culminated in a resilient, independent organization recognized for uncompromising quality.`;
        whyItMattered = `It validated that endurance through the age ${branchAge} crossroads was not stubborn folly, but visionary resilience.`;
        whatChanged = `Day-to-day survival transitioned into deliberate stewardship, sustainable team culture, and creative autonomy.`;
        opportunities = 'True sovereign leadership, high pricing power, and complete calendar autonomy.';
        challenges = 'Heavy governance responsibilities and constant stewardship of organizational integrity.';
        category = 'discovery';
      } else {
        title = 'The Founder-Mentor Synthesis';
        description = `At age ${age}, looking back across the decades, ${name} presides over an enduring legacy born directly from the courageous decision at age ${branchAge}. You now syndicate patient capital and guidance into bold newcomers facing their own defining crossroads, offering the wisdom that only surviving the depths can teach.`;
        parallelEcho = `A timeline defined by enduring resilience, complete autonomy, and generational mentorship.`;
        whatHappened = `You transitioned from hands-on operator to revered mentor and independent elder statesman in your field.`;
        whyItMattered = `Closing the loop on the crossroads at age ${branchAge}, you turn hard-won scar tissue into guidance for future builders.`;
        whatChanged = `Personal ambition matured into generational legacy, philanthropic backing, and enduring peace of mind.`;
        opportunities = 'Lasting cultural legacy, freedom from operational stress, and multi-generational impact.';
        challenges = 'Letting go of direct control and accepting that the next generation must make their own mistakes.';
        category = 'existential';
      }
    } else if (isJobOrCorporate) {
      if (index === 0) {
        title = 'Integration into High-Scale Architecture';
        description = `At age ${age}, having committed to "${decision.title}", ${name} settles into an established institutional organization. The transition from chaotic risk to structural predictability brings restored physical health, deep technical mastery, and access to planetary-scale infrastructure that no small operation could ever afford.`;
        parallelEcho = `In the alternate branch, you would still be wrestling with payroll and early venture volatility.`;
        whatHappened = `You accepted institutional leverage, trading sovereign chaos for predictability, planetary scale, and deep structural resources.`;
        whyItMattered = `Restoring physical equilibrium and financial stability allowed you to sleep soundly and build sustained technical depth.`;
        whatChanged = `Erratic late nights were replaced by structured quarters, institutional mentorship, and predictable compounding wealth.`;
        opportunities = 'Planetary distribution, compounding equity, high compensation, and protected weekends.';
        challenges = 'Navigating organizational politics, slower consensus cycles, and relinquishing sole creative veto.';
        category = 'career';
      } else if (index === 1) {
        title = 'Principal Architect & Global Influence';
        description = `At age ${age}, your rare blend of entrepreneurial hustle and corporate stability accelerates your ascent to Principal Director. You lead strategic multi-million dollar initiatives across international teams, mastering organizational leverage while building significant compounding net worth.`;
        parallelEcho = `A life of deep material stability, intellectual scale, and compounding institutional authority.`;
        whatHappened = `Your cross-functional maturity elevated you into senior leadership directing global strategy and substantial capital.`;
        whyItMattered = `You proved that stepping into institutional stability was not surrender, but mastering a vastly larger arena of influence.`;
        whatChanged = `Individual problem-solving evolved into organizational design, executive alignment, and global team leadership.`;
        opportunities = 'Executive equity packages, speaking platforms, and influence over high-stakes technological infrastructure.';
        challenges = 'High diplomatic overhead and balancing institutional directives against personal convictions.';
        category = 'career';
      } else {
        title = 'The Distinguished Fellow\'s Hearth';
        description = `At age ${age}, ${name} concludes a storied career of high-impact leadership. With comprehensive financial freedom and unbroken family stability, you look back with pride at the decision at age ${branchAge} to prioritize sustainable longevity over perpetual founder burnout.`;
        parallelEcho = `In Reality B, you traded institutional safety for volatile independence. Here, you built an unshakeable fortress of stability.`;
        whatHappened = `You retired with distinguished emeritus standing, exceptional financial security, and deep familial continuity.`;
        whyItMattered = `A lifetime of structured discipline bore fruit in uncompromised health, profound security, and generational abundance.`;
        whatChanged = `Professional titles gave way to contemplative leisure, writing monographs, and savoring family time without anxiety.`;
        opportunities = 'Complete financial immunity, lifelong benefits, and time to pursue curiosity purely for joy.';
        challenges = 'Occasional wondering what an unhedged, wild gamble might have yielded, though tempered by peaceful reality.';
        category = 'existential';
      }
    } else if (isAbroadOrNomadic) {
      if (index === 0) {
        title = 'The Foreign Streetlights of Rebirth';
        description = `At age ${age}, having chosen "${decision.title}", ${name} reconstructs life from zero across an ocean. Navigating language nuances, foreign tenancy, and unfamiliar professional circles, you discover an unexpected energy in being a complete beginner once again. Every morning walk through unfamiliar streets feels like a quiet triumph.`;
        parallelEcho = `In the previous timeline, you remained tied to familiar domestic gravity and established routines.`;
        whatHappened = `You took the leap across borders, embracing foreign customs, fresh credentials, and an entirely new social circle.`;
        whyItMattered = `Severing familiar safety nets forced an exhilarating re-evaluation of who you are when stripped of domestic expectations.`;
        whatChanged = `Everyday logistics required conscious attention; your language skills, tolerance for ambiguity, and adaptability multiplied.`;
        opportunities = 'Global perspective, international network, multilingual fluency, and liberation from home-town scripts.';
        challenges = 'Visa anxieties, bureaucratic hurdles, distance from childhood relatives, and initial moments of isolation.';
        category = 'relocation';
      } else if (index === 1) {
        title = 'The Transnational Bridge';
        description = `At age ${age}, the foreign gamble flourishes into a singular cross-cultural practice. Inspired by "${decision.title}", ${name} establishes a distributed collaborative practice bridging continents, publishing groundbreaking work that neither monoculture could have produced alone. Your home is now a gathering node for global thinkers.`;
        parallelEcho = `Your memory albums contain skylines, festivals, and friendships that only exist because you packed two bags and boarded that flight.`;
        whatHappened = `Your international presence matured into a permanent transnational bridge, recognized for cross-border expertise.`;
        whyItMattered = `You bridged two worlds, leveraging your outsider perspective as a rare and defensible competitive advantage.`;
        whatChanged = `Rootlessness transformed into grounded cosmopolitanism; you move effortlessly between cultures and continents.`;
        opportunities = 'Dual residency freedom, cross-border business opportunities, and an expansive worldview.';
        challenges = 'Managing time zones across loved ones and maintaining emotional closeness across oceans.';
        category = 'discovery';
      } else {
        title = 'The Global Citizen\'s Panorama';
        description = `At age ${age}, seated in a terrace overlooking international waters, ${name} marvels at the cascading universe sparked by the bold relocation choice at age ${branchAge}. A life woven of cultural breadth, fearless adaptability, and unscripted wonder that no single domestic borders could ever have contained.`;
        parallelEcho = `In Reality A, your life played out within one familiar postal code. Here, the world was your canvas.`;
        whatHappened = `You reached mature fulfillment with deep roots in multiple countries and a family raised with global sensibilities.`;
        whyItMattered = `Choosing the unfamiliar over the comfortable at age ${branchAge} gifted you an expansive, boundaryless existence.`;
        whatChanged = `The concept of 'home' broadened from a single address to a constellation of communities across the planet.`;
        opportunities = 'Unhindered global mobility, rich multicultural family heritage, and profound existential peace.';
        challenges = 'Nostalgia for origin roots, balanced by deep gratitude for the courageous departure.';
        category = 'existential';
      }
    } else if (isCreative) {
      if (index === 0) {
        title = 'The Dedicated Studio Rhythms';
        description = `At age ${age}, having committed to "${decision.title}", ${name} organizes life entirely around artistic discipline. Rejecting compromise, you establish a focused daily studio cadence. While financial rewards are initially erratic, the profound joy of working with unfiltered creative sovereignty electrifies your spirits.`;
        parallelEcho = `In the alternate branch, commercial compromise dictated the output; here, your authentic voice remains pure.`;
        whatHappened = `You established an uncompromising creative discipline, prioritizing artistic integrity over hasty commercialization.`;
        whyItMattered = `Choosing creative sovereignty over safe conformity anchored your identity directly in your craft.`;
        whatChanged = `Superficial consumer habits were shed; your days were shaped by flow states, research, and artisanal practice.`;
        opportunities = 'Pure artistic freedom, authentic audience connection, and mastery of creative expression.';
        challenges = 'Financial irregularity, vulnerability to critical reception, and solitary work rhythms.';
        category = 'creative';
      } else if (index === 1) {
        title = 'Signature Voice & Critical Recognition';
        description = `At age ${age}, your body of work achieves international recognition. The persistence sparked by choosing "${decision.title}" at age ${branchAge} yields a signature collection celebrated for its originality and technical depth. Curators, publishers, and patrons seek your perspective precisely because you never diluted your vision.`;
        parallelEcho = `A trajectory where creative risk crystallized into enduring cultural resonance.`;
        whatHappened = `Your dedicated body of work earned prominent exhibitions, awards, and a devoted international collector base.`;
        whyItMattered = `It proved that artistic integrity, when backed by relentless craftsmanship, creates more durable value than trend-chasing.`;
        whatChanged = `From chasing commissions to having patrons patiently wait for your next piece; financial stability met creative sovereignty.`;
        opportunities = 'Institutional retrospectives, monograph publications, and complete creative control over major projects.';
        challenges = 'Protecting studio solitude against escalating public demands and administrative distractions.';
        category = 'discovery';
      } else {
        title = 'The Master Artisan\'s Archive';
        description = `At age ${age}, ${name} looks across a lifetime catalog of creative works that will outlive the century. From the quiet decision at age ${branchAge} to pursue this calling, you built not merely a career, but a testament to what human devotion to beauty and truth can construct.`;
        parallelEcho = `In Reality A, your days were spent in pragmatic tasks; here, you left an immortal imprint upon culture.`;
        whatHappened = `You organized your comprehensive archive and established a residency foundation for aspiring young creators.`;
        whyItMattered = `Your life stood as definitive proof that taking the unconventional creative leap can yield profound human fulfillment.`;
        whatChanged = `Active studio production gave way to archival curation, selective masterclasses, and quiet reflection.`;
        opportunities = 'Immortality of craft, endowed foundation, and the reverent admiration of the artistic community.';
        challenges = 'The bittersweet realization of finite human years against the infinite horizons of art.';
        category = 'existential';
      }
    } else {
      // General purposeful pivot
      if (index === 0) {
        title = 'The Deliberate Crossroads Pivot';
        description = `At age ${age}, having enacted "${decision.title}", ${name} takes decisive ownership of this branch. Discarding conventional inertia, you begin building the foundational competencies and relationships required by this path. The clarity of purpose brings immediate vitality.`;
        parallelEcho = `In the parent timeline, your trajectory was governed by previous momentum.`;
        whatHappened = `You executed the pivotal shift toward "${decision.title}", aligning your daily routine with your new vision.`;
        whyItMattered = `Making this active choice demonstrated that destiny is an ongoing dialogue rather than a single fixed outcome.`;
        whatChanged = `Old routines dissolved; you cultivated new habits and sought mentors experienced in this trajectory.`;
        opportunities = decision.projectedShift || 'Fresh agency, aligned values, and energized purpose.';
        challenges = decision.consequences || 'Learning curves and navigating initial friction.';
        category = 'discovery';
      } else if (index === 1) {
        title = 'The Compounding Horizon';
        description = `At age ${age}, the pivot initiated at age ${branchAge} produces undeniable compounding dividends. ${name} has synthesized your prior life experience with your new path, creating a unique vantage point that distinguishes your work and personal life.`;
        parallelEcho = `A pathway shaped by intentional reinvention and multi-dimensional growth.`;
        whatHappened = `Your deliberate choices gathered momentum, opening unanticipated doors and deep professional fulfillment.`;
        whyItMattered = `It confirmed that your mid-course correction was a catalyst for holistic flourishing.`;
        whatChanged = `Confidence replaced second-guessing; you operate with ease and conviction in this realm.`;
        opportunities = 'High credibility, deep relational fulfillment, and expanded creative bandwidth.';
        challenges = 'Balancing abundant opportunities with the discipline to protect core priorities.';
        category = 'career';
      } else {
        title = 'The Integrated Life Harvest';
        description = `At age ${age}, looking back across the expanse of this branch, ${name} experiences profound peace. Choosing "${decision.title}" at age ${branchAge} was the linchpin that transformed potential regret into a life lived with courage, self-respect, and vibrant humanity.`;
        parallelEcho = `In Reality A, life remained safe and predictable. Here, life was deeply claimed.`;
        whatHappened = `You celebrated a rich life milestone surrounded by the community and accomplishments forged along this path.`;
        whyItMattered = `You proved to yourself that you had the courage to author your own story when it mattered most.`;
        whatChanged = `Every regret was transformed into gratitude for the audacity to choose.`;
        opportunities = 'Profound peace of mind, unshakeable self-knowledge, and an inspiring life story.';
        challenges = 'Savoring the present moment as the horizons of the simulation draw to a close.';
        category = 'existential';
      }
    }

    continuationEvents.push({
      id: `evt-${newBranchId}-${age}-${category}`,
      title,
      age,
      category,
      realityType: 'reality-b',
      isMajor,
      description,
      originBranchId: newBranchId,
      parallelReflection: parallelEcho,
      chapterNumber: baseChapterIndex + index,
      chapterTitle: title,
      whatHappened,
      whyItMattered,
      whatChanged,
      opportunities,
      challenges,
    });
  });

  return continuationEvents;
}

/**
 * Returns the ancestry chain of a branch (from root-b down to the branch).
 */
export function getBranchHistory(simulation: SimulationResult, branchId: string): TimelineBranch[] {
  const branch = simulation.branches[branchId];
  if (!branch) return [];

  const history: TimelineBranch[] = [];
  for (const ancestorId of branch.ancestorBranchIds) {
    if (simulation.branches[ancestorId]) {
      history.push(simulation.branches[ancestorId]);
    }
  }
  history.push(branch);
  return history;
}

/**
 * Returns all direct children of a given branch.
 */
export function getBranchChildren(simulation: SimulationResult, branchId: string): TimelineBranch[] {
  return Object.values(simulation.branches).filter(
    (b) => b.parentBranchId === branchId
  );
}

/**
 * Returns all sibling branches that share the exact same parent branch.
 */
export function getBranchSiblings(simulation: SimulationResult, branchId: string): TimelineBranch[] {
  const branch = simulation.branches[branchId];
  if (!branch || !branch.parentBranchId) {
    // If root-b, all other root branches or just itself
    return [branch].filter(Boolean);
  }
  return getBranchChildren(simulation, branch.parentBranchId);
}

/**
 * Validates chronological continuity of a branch.
 */
export function validateBranchContinuity(branch: TimelineBranch): boolean {
  if (!branch.events || branch.events.length === 0) return false;
  for (let i = 1; i < branch.events.length; i++) {
    if (branch.events[i].age <= branch.events[i - 1].age) {
      return false; // Chronology violated
    }
  }
  return true;
}

/**
 * Safely switches active branch in the simulation.
 */
export function switchActiveBranch(simulation: SimulationResult, branchId: string): SimulationResult {
  if (!simulation.branches[branchId]) {
    console.warn(`Attempted to switch to non-existent branch ID "${branchId}".`);
    return simulation;
  }
  return {
    ...simulation,
    activeBranchId: branchId,
  };
}

export interface BranchTreeNode {
  branch: TimelineBranch;
  depth: number;
  children: BranchTreeNode[];
}

/**
 * Builds a clean hierarchical tree of all branches starting from root branches.
 */
export function buildBranchTree(simulation: SimulationResult): BranchTreeNode[] {
  const allBranches = Object.values(simulation.branches);
  const rootBranches = allBranches.filter((b) => !b.parentBranchId);

  function buildSubtree(branch: TimelineBranch, depth: number): BranchTreeNode {
    const children = allBranches
      .filter((b) => b.parentBranchId === branch.id)
      .map((child) => buildSubtree(child, depth + 1));
    return { branch, depth, children };
  }

  return rootBranches.map((root) => buildSubtree(root, 0));
}

/**
 * Compares two alternate branches based on real simulation events and decisions.
 * Pure narrative comparison with zero fake statistics.
 */
export function compareBranches(
  simulation: SimulationResult,
  branchId1: string,
  branchId2: string
): BranchComparisonData | null {
  const b1 = simulation.branches[branchId1];
  const b2 = simulation.branches[branchId2];

  if (!b1 || !b2) return null;

  // Determine divergence age
  let divergenceAge = simulation.user.currentAge;
  let divergencePrompt = simulation.user.decisionPrompt;

  if (b1.parentBranchId === b2.id) {
    divergenceAge = b1.branchCreationAge;
    divergencePrompt = b1.decisionPrompt || 'The Second Choice';
  } else if (b2.parentBranchId === b1.id) {
    divergenceAge = b2.branchCreationAge;
    divergencePrompt = b2.decisionPrompt || 'The Second Choice';
  } else if (b1.parentBranchId === b2.parentBranchId && b1.parentBranchId !== null) {
    divergenceAge = b1.branchCreationAge;
    divergencePrompt = b1.decisionPrompt || b2.decisionPrompt || 'The Second Choice';
  } else {
    // Find shared ancestor
    const ancestors1 = new Set(b1.ancestorBranchIds);
    for (let i = b2.ancestorBranchIds.length - 1; i >= 0; i--) {
      const ancId = b2.ancestorBranchIds[i];
      if (ancestors1.has(ancId)) {
        const ancBranch = simulation.branches[ancId];
        if (ancBranch) {
          divergenceAge = ancBranch.branchCreationAge;
          divergencePrompt = ancBranch.decisionPrompt || 'Shared Origin';
        }
        break;
      }
    }
  }

  // Collect all unique ages in chronological order
  const ageSet = new Set<number>();
  b1.events.forEach((e) => ageSet.add(e.age));
  b2.events.forEach((e) => ageSet.add(e.age));
  const sortedAges = Array.from(ageSet).sort((a, b) => a - b);

  const differingMilestones = sortedAges.map((age) => ({
    age,
    event1: b1.events.find((e) => e.age === age),
    event2: b2.events.find((e) => e.age === age),
  }));

  // Find post-divergence events
  const postEvents1 = b1.events.filter((e) => e.age > divergenceAge);
  const postEvents2 = b2.events.filter((e) => e.age > divergenceAge);

  const finalEvent1 = b1.events[b1.events.length - 1];
  const finalEvent2 = b2.events[b2.events.length - 1];

  const dimensions = [
    {
      dimension: 'Core Trajectory & Operating Rhythm',
      branch1Value: b1.theme || b1.name,
      branch2Value: b2.theme || b2.name,
    },
    {
      dimension: 'The Pivotal Decision',
      branch1Value: b1.chosenDecision
        ? `"${b1.chosenDecision.title}": ${b1.chosenDecision.description}`
        : `Root alternate leap: "${simulation.user.alternateDirection}"`,
      branch2Value: b2.chosenDecision
        ? `"${b2.chosenDecision.title}": ${b2.chosenDecision.description}`
        : `Root alternate leap: "${simulation.user.alternateDirection}"`,
    },
    {
      dimension: 'Immediate Crucible & Trade-offs',
      branch1Value: b1.chosenDecision?.consequences
        ? b1.chosenDecision.consequences
        : postEvents1[0]?.description || 'Navigating the immediate ripple effects of independent divergence.',
      branch2Value: b2.chosenDecision?.consequences
        ? b2.chosenDecision.consequences
        : postEvents2[0]?.description || 'Navigating the immediate ripple effects of independent divergence.',
    },
    {
      dimension: 'Long-Horizon Synthesis',
      branch1Value: finalEvent1?.description || 'Reflective peace across an unconventional decade.',
      branch2Value: finalEvent2?.description || 'Reflective peace across an unconventional decade.',
    },
  ];

  return {
    branch1: b1,
    branch2: b2,
    divergenceAge,
    divergencePrompt,
    differingMilestones,
    dimensions,
  };
}
