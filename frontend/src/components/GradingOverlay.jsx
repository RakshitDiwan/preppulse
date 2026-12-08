import React, { useState, useEffect } from "react";
import { Loader2, Check } from "lucide-react";

const PIPELINE_STEPS = [
  "Parsing candidate terminology and code references...",
  "Evaluating architectural trade-offs and edge-case handling...",
  "Benchmarking against senior technical rubric...",
  "Synthesizing structured scorecard and recommendations...",
];

export const GradingOverlay = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < PIPELINE_STEPS.length - 1 ? prev + 1 : prev));
    }, 900);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#0d0f12]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl">
        <div className="flex items-center gap-2.5 mb-2">
          <Loader2 className="w-4 h-4 text-zinc-300 animate-spin" />
          <h3 className="text-sm font-semibold text-zinc-100">
            Evaluating Technical Assessment
          </h3>
        </div>
        <p className="text-xs text-zinc-400 mb-5 leading-relaxed">
          Assessing technical depth, domain concepts, and architectural structure...
        </p>

        {/* Steps */}
        <div className="space-y-2">
          {PIPELINE_STEPS.map((step, idx) => {
            const isDone = idx < currentStep;
            const isCurrent = idx === currentStep;
            return (
              <div
                key={step}
                className={`flex items-center gap-2.5 text-xs py-1 transition-colors ${
                  isDone
                    ? "text-zinc-400"
                    : isCurrent
                    ? "text-zinc-100 font-medium"
                    : "text-zinc-600"
                }`}
              >
                {isDone ? (
                  <Check className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                ) : isCurrent ? (
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-200 animate-ping shrink-0 mx-1" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-700 shrink-0 mx-1" />
                )}
                <span>{step}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
