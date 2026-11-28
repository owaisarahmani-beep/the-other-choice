import React, { useState, useEffect } from 'react';
import { 
  X, 
  Archive, 
  Trash2, 
  Edit3, 
  Check, 
  Clock, 
  GitFork, 
  ArrowRight, 
  AlertTriangle,
  Plus
} from 'lucide-react';
import { SimulationResult } from '../../engine/types';
import { 
  loadArchive, 
  renameSimulationInArchive, 
  deleteSimulationFromArchive 
} from '../../utils/storage';

interface ArchiveModalProps {
  isOpen: boolean;
  activeSimulationId?: string;
  onClose: () => void;
  onSelectSimulation: (simulation: SimulationResult) => void;
  onNewSimulation: () => void;
}

export const ArchiveModal: React.FC<ArchiveModalProps> = ({
  isOpen,
  activeSimulationId,
  onClose,
  onSelectSimulation,
  onNewSimulation,
}) => {
  const [archive, setArchive] = useState<SimulationResult[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Load archive on open
  useEffect(() => {
    if (isOpen) {
      setArchive(loadArchive());
      setEditingId(null);
      setDeleteConfirmId(null);
    }
  }, [isOpen]);

  // Keyboard accessibility
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteConfirmId) {
          setDeleteConfirmId(null);
        } else if (editingId) {
          setEditingId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, deleteConfirmId, editingId, onClose]);

  if (!isOpen) return null;

  const handleStartRename = (sim: SimulationResult) => {
    setEditingId(sim.id);
    setEditingTitle(sim.title || `The Two Lives of ${sim.user.displayName}`);
  };

  const handleSaveRename = (id: string) => {
    if (editingTitle.trim()) {
      const updated = renameSimulationInArchive(id, editingTitle.trim());
      setArchive(updated);
    }
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    const { archive: updated, activeSimulation: newActive } = deleteSimulationFromArchive(id);
    setArchive(updated);
    setDeleteConfirmId(null);

    // If deleted simulation was the active one and we have a new active one, update
    if (activeSimulationId === id && newActive) {
      onSelectSimulation(newActive);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#080910]/85 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-modal-title"
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] bg-[#11121C] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-250"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 sm:p-8 pb-5 border-b border-white/10 flex items-start justify-between gap-4 shrink-0 bg-[#0c0d16]">
          <div>
            <div className="flex items-center gap-2 mb-2 text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-[#D9A66F]/15 border border-[#D9A66F]/30 text-[#D9A66F] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Archive className="w-3.5 h-3.5" />
                My Stories
              </span>
              <span className="text-[#606075]">•</span>
              <span className="text-[#AAA9A3]">{archive.length} Saved {archive.length === 1 ? 'Story' : 'Stories'}</span>
            </div>

            <h3
              id="archive-modal-title"
              className="font-heading text-xl sm:text-2xl font-bold text-[#F3F0E9] tracking-tight"
            >
              Your Saved Stories
            </h3>

            <p className="text-xs font-mono text-[#AAA9A3] mt-1.5 leading-relaxed">
              Revisit, rename, or resume your alternate-life narratives from private local storage.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/5 text-[#AAA9A3] hover:text-[#F3F0E9] hover:bg-white/10 transition-colors focus:outline-none focus:ring-1 focus:ring-white/20 cursor-pointer"
            aria-label="Close archive dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Archive List */}
        <div className="p-6 sm:p-8 space-y-4 flex-1 overflow-y-auto">
          {archive.length === 0 ? (
            /* Empty State */
            <div className="p-12 text-center space-y-4 rounded-2xl bg-[#0c0d16] border border-dashed border-white/10">
              <div className="w-12 h-12 rounded-full bg-white/5 text-[#9292A5] flex items-center justify-center mx-auto">
                <Archive className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading text-base font-bold text-[#F5F3FF]">
                  No Archived Universes
                </h4>
                <p className="text-xs text-[#9292A5] font-mono max-w-sm mx-auto">
                  You haven't preserved any parallel simulations yet. Formulate a crossroads decision to branch your first universe.
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onNewSimulation();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#F5F3FF] hover:bg-white text-[#080910] font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Calibrate New Simulation</span>
              </button>
            </div>
          ) : (
            archive.map((sim) => {
              const isCurrent = sim.id === activeSimulationId;
              const branchCount = Object.keys(sim.branches || {}).length || 1;
              const activeBranch = sim.branches?.[sim.activeBranchId] || sim.branches?.['root-b'];
              const dateStr = sim.createdAt 
                ? new Date(sim.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Recent';

              const isConfirmingDelete = deleteConfirmId === sim.id;
              const isEditing = editingId === sim.id;

              return (
                <div
                  key={sim.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isCurrent
                      ? 'bg-[#16120c] border-[#F4B978]/40 shadow-[0_0_25px_rgba(244,185,120,0.08)]'
                      : 'bg-[#0c0d16] border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    {/* Simulation Information */}
                    <div className="space-y-2 flex-1">
                      {/* Top Badges */}
                      <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
                        {isCurrent && (
                          <span className="px-2 py-0.5 rounded bg-[#F4B978]/15 text-[#F4B978] border border-[#F4B978]/30 font-bold text-[10px]">
                            CURRENT SESSION
                          </span>
                        )}
                        <span className="text-[#F5F3FF] font-semibold">
                          {sim.user.displayName.toUpperCase()}
                        </span>
                        <span className="text-[#606075]">•</span>
                        <span className="text-[#9292A5]">Anchor Age {sim.user.currentAge}</span>
                        <span className="text-[#606075]">•</span>
                        <span className="text-[#A78BFA] flex items-center gap-1">
                          <GitFork className="w-3 h-3" />
                          {branchCount} {branchCount === 1 ? 'Universe' : 'Universes'}
                        </span>
                        <span className="text-[#606075]">•</span>
                        <span className="text-[#606075] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {dateStr}
                        </span>
                      </div>

                      {/* Title: Inline Edit or Display */}
                      {isEditing ? (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename(sim.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="bg-[#11121C] border border-[#F4B978] rounded-lg px-3 py-1.5 text-sm font-heading font-bold text-[#F5F3FF] focus:outline-none flex-1"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveRename(sim.id)}
                            className="p-1.5 rounded-lg bg-[#F4B978] text-[#080910] hover:bg-[#ffc88b] transition-colors cursor-pointer"
                            title="Save Title"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="p-1.5 rounded-lg bg-white/10 text-[#9292A5] hover:text-[#F5F3FF] transition-colors cursor-pointer"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 group">
                          <h4 className="font-heading text-lg font-bold text-[#F5F3FF]">
                            {sim.title || `The Two Lives of ${sim.user.displayName}`}
                          </h4>
                          <button
                            onClick={() => handleStartRename(sim)}
                            className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-white/10 text-[#9292A5] hover:text-[#F5F3FF] transition-all cursor-pointer"
                            title="Rename simulation"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Summary text */}
                      <p className="text-xs text-[#9292A5] font-mono leading-relaxed line-clamp-2">
                        Crossroads: "{sim.user.decisionPrompt}"
                      </p>

                      {/* Active Branch info */}
                      {activeBranch && (
                        <div className="text-[11px] font-mono text-[#F4B978] pt-1">
                          Active Timeline: <strong>{activeBranch.shortLabel} // {activeBranch.name}</strong>
                        </div>
                      )}
                    </div>

                    {/* Simulation Actions */}
                    <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                      {isConfirmingDelete ? (
                        /* Delete Confirmation State */
                        <div className="flex items-center gap-2 p-2 rounded-xl bg-red-950/40 border border-red-500/40 text-xs font-mono">
                          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                          <span className="text-red-200">Delete?</span>
                          <button
                            onClick={() => handleDelete(sim.id)}
                            className="px-2 py-1 rounded bg-red-500 hover:bg-red-600 text-white font-bold cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-[#F5F3FF] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => setDeleteConfirmId(sim.id)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-red-500/10 text-[#9292A5] hover:text-red-400 transition-colors cursor-pointer"
                            title="Delete simulation"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => {
                              onSelectSimulation(sim);
                              onClose();
                            }}
                            className={`px-4 py-2 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-white/10 text-[#F5F3FF] hover:bg-white/15'
                                : 'bg-[#F4B978] text-[#080910] hover:bg-[#ffc88b]'
                            }`}
                          >
                            <span>{isCurrent ? 'Resume' : 'Open'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 sm:p-8 pt-4 pb-5 border-t border-white/10 bg-[#0c0d16] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 text-xs font-mono">
          <span className="text-[#606075]">
            Stories are stored privately in your browser's local storage.
          </span>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                onClose();
                onNewSimulation();
              }}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-[#D9A66F] hover:bg-[#E5B582] text-[#0D0E12] font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Explore another life</span>
            </button>

            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-[#AAA9A3] hover:text-[#F3F0E9] transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
