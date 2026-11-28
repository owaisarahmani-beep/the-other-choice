import { SimulationResult, OnboardingData } from '../engine/types';
import { createRootBranch } from '../engine/branchEngine';

const SIMULATION_STORAGE_KEY = 'the_other_choice_active_simulation_v2';
const ONBOARDING_DRAFT_KEY = 'the_other_choice_onboarding_draft_v2';
const ARCHIVE_STORAGE_KEY = 'the_other_choice_archive_v1';

/**
 * Defensively validates and normalizes a stored simulation object.
 * Applies safe fallbacks for missing properties without modifying the original.
 */
export function normalizeSimulation(raw: any): SimulationResult | null {
  if (!raw || typeof raw !== 'object') return null;

  // Validate core required entities
  if (
    !raw.id ||
    !raw.user ||
    !raw.realityA ||
    !raw.realityB ||
    !Array.isArray(raw.realityA.events) ||
    !Array.isArray(raw.realityB.events)
  ) {
    return null;
  }

  const name = raw.user.displayName?.trim() || 'Traveler';

  // Defensive branches normalization
  let branches = raw.branches;
  if (!branches || typeof branches !== 'object' || Object.keys(branches).length === 0) {
    const rootBranch = createRootBranch(raw.realityB, raw.user);
    branches = {
      [rootBranch.id]: rootBranch,
    };
  }

  // Defensive activeBranchId normalization
  let activeBranchId = raw.activeBranchId;
  if (!activeBranchId || !branches[activeBranchId]) {
    activeBranchId = Object.keys(branches)[0] || 'root-b';
  }

  // Defensive title
  const title = raw.title?.trim() || `The Two Lives of ${name}`;

  // Defensive reflections array
  const reflections = Array.isArray(raw.reflections)
    ? raw.reflections.filter((r: any) => r && typeof r.content === 'string')
    : [];

  // Defensive dates & versions
  const createdAt = raw.createdAt || new Date().toISOString();
  const updatedAt = raw.updatedAt || createdAt;
  const version = raw.version || '3.0.0';
  const premise = raw.premise || `At age ${raw.user.currentAge || 25}, two diverging paths shaped your work, relationships, and sense of purpose.`;
  const disclaimer = raw.disclaimer || 'This story is an imaginative personal thought experiment. It is not an algorithmic prediction of real life.';

  return {
    ...raw,
    title,
    branches,
    activeBranchId,
    reflections,
    createdAt,
    updatedAt,
    version,
    premise,
    disclaimer,
  };
}

/**
 * Saves a simulation result safely to localStorage and updates the archive
 */
export function saveSimulation(simulation: SimulationResult): void {
  try {
    const updatedSim = {
      ...simulation,
      title: simulation.title || `The Two Lives of ${simulation.user.displayName}`,
      updatedAt: new Date().toISOString(),
    };
    const serialized = JSON.stringify(updatedSim);
    localStorage.setItem(SIMULATION_STORAGE_KEY, serialized);

    // Synchronize with archive list
    upsertSimulationToArchive(updatedSim);
  } catch (error) {
    console.warn('Unable to persist simulation to localStorage:', error);
  }
}

/**
 * Loads the active simulation from localStorage, with defensive validation
 * and automatic migration from legacy v1 storage keys.
 */
export function loadSimulation(): SimulationResult | null {
  try {
    let raw = localStorage.getItem(SIMULATION_STORAGE_KEY);

    // Backward compatibility: check legacy v1 keys if v2 is empty
    if (!raw) {
      const legacyKeys = [
        'the_other_choice_active_simulation_v1',
        'the_other_choice_simulation',
      ];
      for (const k of legacyKeys) {
        const legacyVal = localStorage.getItem(k);
        if (legacyVal) {
          try {
            const parsedLegacy = JSON.parse(legacyVal);
            const normalized = normalizeSimulation(parsedLegacy);
            if (normalized) {
              localStorage.setItem(SIMULATION_STORAGE_KEY, JSON.stringify(normalized));
              localStorage.removeItem(k); // Clean up legacy key
              return normalized;
            }
          } catch {
            // continue
          }
        }
      }
    }

    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return normalizeSimulation(parsed);
  } catch (error) {
    console.warn('Unable to parse stored simulation:', error);
    return null;
  }
}

/**
 * Loads all saved simulations from the archive, with backward-compatibility
 * migration and normalization.
 */
export function loadArchive(): SimulationResult[] {
  try {
    let raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);

    // Backward compatibility: check legacy archive key if empty
    if (!raw) {
      const legacyRaw = localStorage.getItem('the_other_choice_archive');
      if (legacyRaw) {
        raw = legacyRaw;
        try {
          localStorage.setItem(ARCHIVE_STORAGE_KEY, legacyRaw);
          localStorage.removeItem('the_other_choice_archive');
        } catch {
          // ignore
        }
      }
    }

    let list: SimulationResult[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        list = parsed
          .map((item) => normalizeSimulation(item))
          .filter((item): item is SimulationResult => item !== null);
      }
    }

    // If archive is empty and an active simulation exists, seed archive with it
    if (list.length === 0) {
      const active = loadSimulation();
      if (active) {
        list = [active];
        saveArchiveList(list);
      }
    }

    return list;
  } catch (error) {
    console.warn('Unable to load simulation archive:', error);
    const active = loadSimulation();
    return active ? [active] : [];
  }
}

/**
 * Internal helper to save archive list to localStorage
 */
function saveArchiveList(list: SimulationResult[]): void {
  try {
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(list));
  } catch (error) {
    console.warn('Unable to save archive list:', error);
  }
}

/**
 * Upserts a simulation into the archive list
 */
function upsertSimulationToArchive(sim: SimulationResult): void {
  try {
    const archive = loadArchive();
    const index = archive.findIndex((item) => item.id === sim.id);
    if (index >= 0) {
      archive[index] = sim;
    } else {
      archive.unshift(sim);
    }
    saveArchiveList(archive);
  } catch (error) {
    console.warn('Unable to upsert simulation to archive:', error);
  }
}

/**
 * Renames a simulation by ID in both archive and active simulation (if matched)
 */
export function renameSimulationInArchive(id: string, newTitle: string): SimulationResult[] {
  const cleanTitle = newTitle.trim();
  if (!cleanTitle) return loadArchive();

  const archive = loadArchive();
  const updated = archive.map((item) => {
    if (item.id === id) {
      return {
        ...item,
        title: cleanTitle,
        updatedAt: new Date().toISOString(),
      };
    }
    return item;
  });

  saveArchiveList(updated);

  // If active simulation is this one, update it as well
  const active = loadSimulation();
  if (active && active.id === id) {
    const updatedActive = {
      ...active,
      title: cleanTitle,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(SIMULATION_STORAGE_KEY, JSON.stringify(updatedActive));
    } catch {
      // ignore
    }
  }

  return updated;
}

/**
 * Deletes a simulation from the archive.
 * Returns the updated archive and the new active simulation (if any).
 */
export function deleteSimulationFromArchive(id: string): {
  archive: SimulationResult[];
  activeSimulation: SimulationResult | null;
} {
  const archive = loadArchive();
  const updated = archive.filter((item) => item.id !== id);
  saveArchiveList(updated);

  const active = loadSimulation();
  let newActive = active;

  if (active && active.id === id) {
    if (updated.length > 0) {
      newActive = updated[0];
      try {
        localStorage.setItem(SIMULATION_STORAGE_KEY, JSON.stringify(newActive));
      } catch {
        // ignore
      }
    } else {
      newActive = null;
      clearSimulation();
    }
  }

  return { archive: updated, activeSimulation: newActive };
}

/**
 * Opens a simulation from the archive and marks it as active
 */
export function openSimulationFromArchive(id: string): SimulationResult | null {
  const archive = loadArchive();
  const found = archive.find((item) => item.id === id);
  if (found) {
    try {
      localStorage.setItem(SIMULATION_STORAGE_KEY, JSON.stringify(found));
    } catch {
      // ignore
    }
    return found;
  }
  return null;
}

/**
 * Removes the active simulation from localStorage
 */
export function clearSimulation(): void {
  try {
    localStorage.removeItem(SIMULATION_STORAGE_KEY);
    localStorage.removeItem('the_other_choice_active_simulation_v1');
    localStorage.removeItem('the_other_choice_simulation');
  } catch (error) {
    console.warn('Unable to remove simulation from localStorage:', error);
  }
}

/**
 * Saves an onboarding draft in progress
 */
export function saveOnboardingDraft(draft: Partial<OnboardingData>): void {
  try {
    localStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft));
  } catch (error) {
    console.warn('Unable to persist onboarding draft:', error);
  }
}

/**
 * Loads any existing onboarding draft
 */
export function loadOnboardingDraft(): Partial<OnboardingData> | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<OnboardingData>;
  } catch (error) {
    console.warn('Unable to parse onboarding draft:', error);
    return null;
  }
}

/**
 * Clears the onboarding draft
 */
export function clearOnboardingDraft(): void {
  try {
    localStorage.removeItem(ONBOARDING_DRAFT_KEY);
  } catch (error) {
    console.warn('Unable to clear onboarding draft:', error);
  }
}
