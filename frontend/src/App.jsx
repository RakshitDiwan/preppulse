import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Header } from "./components/Header";
import { SetupView } from "./components/SetupView";
import { InterviewStudio } from "./components/InterviewStudio";
import { GradingOverlay } from "./components/GradingOverlay";
import { ReportView } from "./components/ReportView";
import { HistoryDrawer } from "./components/HistoryDrawer";

function App() {
  const { stage } = useSelector((state) => state.interview);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0d0f12] text-zinc-200 flex flex-col font-sans selection:bg-zinc-800 selection:text-zinc-100">
      {/* Navigation Header */}
      <Header onOpenHistory={() => setIsHistoryOpen(true)} />

      {/* Main Content Area */}
      <main className="flex-1">
        {stage === "setup" && <SetupView />}
        {(stage === "interview" || stage === "grading") && <InterviewStudio />}
        {stage === "grading" && <GradingOverlay />}
        {stage === "report" && <ReportView />}
      </main>

      {/* History Slide-over Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      {/* Minimal Footer */}
      <footer className="border-t border-zinc-850 py-5 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-zinc-400">PrepPulse</span>
            <span>•</span>
            <span>Technical Interview System</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-400 font-mono text-[11px]">
            <span>React • Redux Toolkit • Groq LPU</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
