import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { About } from './components/About';
import { Footer } from './components/Footer';
import { OnboardingData, SimulationResult } from './engine/types';
import { generateSimulation } from './engine/generator';
import { loadSimulation, saveSimulation } from './utils/storage';

// Lazy-load heavier interactive and simulation views to keep initial landing page light & fast
const RealityGateway = lazy(() => import('./components/RealityGateway').then((m) => ({ default: m.RealityGateway })));
const SimulationView = lazy(() => import('./components/simulation/SimulationView').then((m) => ({ default: m.SimulationView })));
const MyStoriesView = lazy(() => import('./components/simulation/MyStoriesView').then((m) => ({ default: m.MyStoriesView })));
const ArchiveModal = lazy(() => import('./components/simulation/ArchiveModal').then((m) => ({ default: m.ArchiveModal })));

const ViewLoadingFallback: React.FC = () => (
  <div className="min-h-screen bg-[#0D0E12] flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-8 h-8 flex items-center justify-center animate-spin">
        <div className="absolute inset-0 rounded-full border border-[#86BBD8]/40 border-t-[#86BBD8]" />
        <div className="absolute inset-1 rounded-full border border-[#D9A66F]/40 border-b-[#D9A66F]" />
      </div>
      <span className="text-xs font-mono text-[#AAA9A3] tracking-wider uppercase">Loading experience...</span>
    </div>
  </div>
);

export default function App(): React.JSX.Element {
  const [currentView, setCurrentView] = useState<'landing' | 'simulation' | 'my-stories'>('landing');
  const [activeSimulation, setActiveSimulation] = useState<SimulationResult | null>(null);
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  // Restore existing simulation on initial mount
  useEffect(() => {
    const saved = loadSimulation();
    const savedView = localStorage.getItem('the_other_choice_active_view');
    if (saved) {
      setActiveSimulation(saved);
      if (savedView === 'simulation') {
        setCurrentView('simulation');
      } else if (savedView === 'my-stories') {
        setCurrentView('my-stories');
      } else {
        setCurrentView('landing');
      }
    }
  }, []);

  const handleOpenGateway = () => {
    setIsGatewayOpen(true);
  };

  const handleCloseGateway = () => {
    setIsGatewayOpen(false);
  };

  const handleSimulationReady = (data: OnboardingData) => {
    const newSim = generateSimulation(data);
    saveSimulation(newSim);
    setActiveSimulation(newSim);
    setCurrentView('simulation');
    localStorage.setItem('the_other_choice_active_view', 'simulation');
    setIsGatewayOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreConcept = () => {
    const element = document.getElementById('how-it-works');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExitSimulation = () => {
    setCurrentView('landing');
    localStorage.setItem('the_other_choice_active_view', 'landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeSimulation = () => {
    if (activeSimulation) {
      setCurrentView('simulation');
      localStorage.setItem('the_other_choice_active_view', 'simulation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenMyStories = () => {
    setCurrentView('my-stories');
    localStorage.setItem('the_other_choice_active_view', 'my-stories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#080910] text-[#F5F3FF] selection:bg-[#A78BFA]/30 selection:text-[#F5F3FF] font-body relative">
      <Suspense fallback={<ViewLoadingFallback />}>
        {currentView === 'my-stories' ? (
          /* Dedicated My Stories View */
          <MyStoriesView
            activeSimulation={activeSimulation}
            onSelectStory={(sim) => {
              setActiveSimulation(sim);
              saveSimulation(sim);
              setCurrentView('simulation');
              localStorage.setItem('the_other_choice_active_view', 'simulation');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStoryDeleted={(_deletedId, newActive) => {
              setActiveSimulation(newActive);
            }}
            onNewStory={handleOpenGateway}
            onBackToHome={() => {
              setCurrentView('landing');
              localStorage.setItem('the_other_choice_active_view', 'landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : currentView === 'simulation' && activeSimulation ? (
          /* Dedicated Simulation / Story View */
          <SimulationView
            simulation={activeSimulation}
            onNewSimulation={handleOpenGateway}
            onExit={handleExitSimulation}
            onOpenMyStories={handleOpenMyStories}
            onSimulationUpdate={(updated) => setActiveSimulation(updated)}
          />
        ) : (
          /* Landing Page View */
          <>
            <Navbar
              onOpenGateway={handleOpenGateway}
              hasActiveSimulation={!!activeSimulation}
              onResumeSimulation={handleResumeSimulation}
              onOpenArchive={() => setIsArchiveOpen(true)}
              onOpenMyStories={handleOpenMyStories}
            />

            <main>
              <Hero
                onStartSimulation={handleOpenGateway}
                onExploreConcept={handleExploreConcept}
              />
              <HowItWorks />
              <About />
            </main>

            <Footer />
          </>
        )}

        {/* Multi-Step Personal Story Onboarding Modal */}
        <RealityGateway
          isOpen={isGatewayOpen}
          onClose={handleCloseGateway}
          onSimulationReady={handleSimulationReady}
        />

        {/* Archive / Stories Modal (Secondary access) */}
        <ArchiveModal
          isOpen={isArchiveOpen}
          activeSimulationId={activeSimulation?.id}
          onClose={() => setIsArchiveOpen(false)}
          onSelectSimulation={(sim) => {
            setActiveSimulation(sim);
            saveSimulation(sim);
            setCurrentView('simulation');
            localStorage.setItem('the_other_choice_active_view', 'simulation');
            setIsArchiveOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onNewSimulation={handleOpenGateway}
        />
      </Suspense>
    </div>
  );
}
