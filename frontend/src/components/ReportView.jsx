import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetSession } from "../store/interviewSlice";
import {
  RotateCcw,
  Printer,
  ChevronDown,
  ChevronUp,
  Check,
  AlertCircle,
  FileText,
} from "lucide-react";

export const ReportView = () => {
  const dispatch = useDispatch();
  const { evaluation } = useSelector((state) => state.interview);
  const [expandedQuestions, setExpandedQuestions] = useState({});

  useEffect(() => {
    if (evaluation?.feedbackList?.length > 0) {
      setExpandedQuestions({ [evaluation.feedbackList[0].questionId]: true });
    }
  }, [evaluation]);

  if (!evaluation) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center text-zinc-400">
        No evaluation data found.
        <button
          onClick={() => dispatch(resetSession())}
          className="mt-4 px-4 py-2 rounded-md bg-zinc-800 text-zinc-200 text-xs"
        >
          Return to Setup
        </button>
      </div>
    );
  }

  const toggleExpand = (qId) => {
    setExpandedQuestions((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const score = evaluation.overallScore;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14 print:p-0">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-zinc-800/80 print:hidden">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
            Assessment Scorecard
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-zinc-100">
            Technical Evaluation Summary
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-zinc-400" />
            <span>Print Report</span>
          </button>
          <button
            onClick={() => dispatch(resetSession())}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Session</span>
          </button>
        </div>
      </div>

      {/* Hero Scorecard */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-6 sm:p-7 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
          {/* Numeric Score */}
          <div className="flex flex-col items-start justify-center border-b md:border-b-0 md:border-r border-zinc-800/80 pb-4 md:pb-0 md:pr-6">
            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
              Overall Score
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl sm:text-5xl font-mono font-bold text-zinc-100">
                {score}
              </span>
              <span className="text-sm font-mono text-zinc-400">/ 100</span>
            </div>
            <div className="mt-2 text-xs font-medium text-zinc-300 px-2.5 py-0.5 rounded bg-zinc-800 border border-zinc-700/60">
              {evaluation.verdict}
            </div>
          </div>

          {/* Verdict Description */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-medium text-zinc-400">
              Executive Evaluation
            </div>
            <p className="text-sm sm:text-base font-normal text-zinc-200 leading-relaxed">
              {evaluation.summaryVerdict}
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-zinc-400 font-mono">
              <span>Track: <strong className="text-zinc-300">{evaluation.role}</strong></span>
              <span>•</span>
              <span>Level: <strong className="text-zinc-300">{evaluation.experienceLevel}</strong></span>
              <span>•</span>
              <span>Date: <strong className="text-zinc-300">{new Date(evaluation.createdAt).toLocaleDateString()}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Dimensional Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
        {[
          { label: "Technical Precision", value: evaluation.metrics?.technicalAccuracy || 8 },
          { label: "Architectural Depth", value: evaluation.metrics?.depth || 7 },
          { label: "Communication & Clarity", value: evaluation.metrics?.communication || 8 },
          { label: "Edge-Case Handling", value: evaluation.metrics?.edgeCases || 7 },
        ].map((m) => (
          <div
            key={m.label}
            className="p-3.5 rounded-lg bg-zinc-900/30 border border-zinc-800/80"
          >
            <div className="text-[11px] text-zinc-400 font-medium mb-1 truncate">
              {m.label}
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-mono font-semibold text-zinc-100">
                {m.value}
              </span>
              <span className="text-xs text-zinc-400 font-mono">/ 10</span>
            </div>
            <div className="w-full bg-zinc-800 h-1 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-zinc-300 h-full rounded-full transition-all duration-300"
                style={{ width: `${(m.value / 10) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-4 h-4 text-zinc-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
            Per-Question Review & Feedback
          </h2>
        </div>

        {(evaluation.feedbackList || []).map((item, idx) => {
          const isExpanded = expandedQuestions[item.questionId];
          const qScore = item.score;
          return (
            <div
              key={item.questionId}
              className="border border-zinc-800/80 rounded-lg overflow-hidden bg-zinc-900/20 transition-all"
            >
              {/* Question Header Bar */}
              <div
                onClick={() => toggleExpand(item.questionId)}
                className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-zinc-900/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-6 h-6 rounded bg-zinc-800 text-zinc-300 font-mono text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-zinc-100 truncate">
                      {item.questionTitle}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700/60">
                    {qScore} / 100
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-zinc-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-zinc-500" />
                  )}
                </div>
              </div>

              {/* Collapsible Details */}
              {isExpanded && (
                <div className="p-5 border-t border-zinc-800/80 bg-zinc-900/40 space-y-5 text-xs">
                  {/* Prompt */}
                  <div>
                    <div className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px] mb-1">
                      Problem Context
                    </div>
                    <p className="text-zinc-300 leading-relaxed font-normal">
                      {item.questionPrompt}
                    </p>
                  </div>

                  {/* Candidate Answer */}
                  <div>
                    <div className="font-semibold text-zinc-400 uppercase tracking-wider text-[10px] mb-1">
                      Candidate Answer Recorded
                    </div>
                    <div className="p-3.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300 leading-relaxed font-mono whitespace-pre-wrap">
                      {item.userAnswer || "No answer recorded."}
                    </div>
                  </div>

                  {/* Evaluation Columns */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Strengths */}
                    <div className="p-3.5 rounded bg-zinc-900/80 border border-zinc-800">
                      <div className="font-semibold text-zinc-300 uppercase tracking-wider text-[10px] mb-2 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Strengths</span>
                      </div>
                      <ul className="space-y-1.5 text-zinc-300">
                        {(item.strengths || []).map((str, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-1.5 leading-relaxed">
                            <span className="text-zinc-500">•</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Areas for Improvement */}
                    <div className="p-3.5 rounded bg-zinc-900/80 border border-zinc-800">
                      <div className="font-semibold text-zinc-300 uppercase tracking-wider text-[10px] mb-2 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Growth Areas</span>
                      </div>
                      <ul className="space-y-1.5 text-zinc-300">
                        {(item.improvements || []).map((imp, iIdx) => (
                          <li key={iIdx} className="flex items-start gap-1.5 leading-relaxed">
                            <span className="text-zinc-500">•</span>
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Terminology */}
                  <div className="space-y-1.5">
                    <div className="text-zinc-400 font-medium">Domain Concepts:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(item.matchedKeywords || []).map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700/60 text-zinc-200 text-[11px]"
                        >
                          ✓ {kw}
                        </span>
                      ))}
                      {(item.missingKeywords || []).map((kw) => (
                        <span
                          key={kw}
                          className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 text-[11px]"
                        >
                          + Missing: {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Benchmark Model Answer */}
                  <div className="p-3.5 rounded bg-zinc-850 border border-zinc-750">
                    <div className="font-semibold text-zinc-200 uppercase tracking-wider text-[10px] mb-1.5">
                      Senior Staff Benchmark Reference
                    </div>
                    <p className="text-zinc-300 leading-relaxed font-sans">
                      {item.idealAnswer}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
