import { SimulationResult, OnboardingData } from '../engine/types';
import { createRootBranch } from '../engine/branchEngine';

const SIMULATION_STORAGE_KEY = 'the_other_choice_active_simulation_v2';
const ONBOARDING_DRAFT_KEY = 'the_other_choice_onboarding_draft_v2';
const ARCHIVE_STORAGE_KEY = 'the_other_choice_archive_v1';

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
 */
export function loadSimulation(): SimulationResult | null {
  try {
    const raw = localStorage.getItem(SIMULATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    
    // Defensive validation of essential shape
    if (
      parsed &&
      parsed.id &&
      parsed.user &&
      parsed.realityA &&
      parsed.realityB &&
      Array.isArray(parsed.realityA.events) &&
      Array.isArray(parsed.realityB.events)
    ) {
      // Defensive migration: ensure branches and activeBranchId exist
      if (!parsed.branches || typeof parsed.branches !== 'object' || Object.keys(parsed.branches).length === 0) {
        const rootBranch = createRootBranch(parsed.realityB, parsed.user);
        parsed.branches = {
          [rootBranch.id]: rootBranch,
        };
        parsed.activeBranchId = rootBranch.id;
      }

      // Ensure activeBranchId is valid
      if (!parsed.activeBranchId || !parsed.branches[parsed.activeBranchId]) {
        const firstBranchKey = Object.keys(parsed.branches)[0] || 'root-b';
        parsed.activeBranchId = firstBranchKey;
      }

      if (!parsed.title) {
        parsed.title = `The Two Lives of ${parsed.user.displayName}`;
      }

      // Defensive migration: ensure reflections array exists
      if (!Array.isArray(parsed.reflections)) {
        parsed.reflections = [];
      }

      return parsed as SimulationResult;
    }
    return null;
  } catch (error) {
    console.warn('Unable to parse stored simulation:', error);
    return null;
  }
}

/**
 * Loads all saved simulations from the archive
 */
export function loadArchive(): SimulationResult[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    let list: SimulationResult[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        list = parsed.filter(
          (item) => item && item.id && item.user && item.realityA && item.realityB
        );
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
