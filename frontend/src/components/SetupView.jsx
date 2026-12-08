import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateConfig, fetchQuestionsThunk } from "../store/interviewSlice";
import { ROLE_PRESETS } from "../data/roles";
import { useToast } from "../context/ToastContext";
import {
  Code2,
  Server,
  Layers,
  Cpu,
  Binary,
  ArrowRight,
  Check,
  AlertCircle,
  HelpCircle
} from "lucide-react";

const ICON_MAP = {
  Code2,
  Server,
  Layers,
  Cpu,
  Binary,
};

const EXPERIENCE_LEVELS = [
  { id: "Junior", label: "Junior", desc: "Core syntax, common APIs, fundamental data flow" },
  { id: "Mid-Level", label: "Mid-Level", desc: "Performance, lifecycle, modular architecture" },
  { id: "Senior", label: "Senior", desc: "Distributed scale, failure modes, design trade-offs" },
];

const TOPIC_PRESETS = [
  "Core Architecture & Patterns",
  "Performance & Optimization",
  "Security & Authentication",
  "Concurrency & Edge Cases",
];

export const SetupView = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const { config, loadingStatus, error } = useSelector((state) => state.interview);

  const [isCustom, setIsCustom] = useState(config.isCustomRole);
  const [customTitle, setCustomTitle] = useState(config.customRoleTitle || "");

  const handleSelectRole = (roleId) => {
    setIsCustom(false);
    dispatch(updateConfig({ rolePreset: roleId, isCustomRole: false }));
  };

  const handleStart = async () => {
    if (isCustom && !customTitle.trim()) {
      addToast("Please specify the custom role title", "error");
      return;
    }

    const payload = {
      ...config,
      isCustomRole: isCustom,
      customRoleTitle: isCustom ? customTitle.trim() : "",
    };

    dispatch(updateConfig(payload));
    dispatch(fetchQuestionsThunk(payload));
  };

  const selectedPreset = ROLE_PRESETS.find((r) => r.id === config.rolePreset) || ROLE_PRESETS[0];

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
      {/* Editorial Header */}
      <div className="mb-10 pb-8 border-b border-zinc-800/80">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-100 mb-2">
          New Practice Session
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl leading-relaxed">
          Configure your engineering track and difficulty. Questions are tailored to real-world production scenarios with comprehensive evaluation against senior engineering rubrics.
        </p>
      </div>

      <div className="space-y-10">
        {/* Step 1: Track Selection */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              1. Engineering Track
            </label>
            <button
              onClick={() => setIsCustom(!isCustom)}
              className="text-xs text-zinc-400 hover:text-zinc-200 underline underline-offset-4 transition-colors"
            >
              {isCustom ? "Select from standard tracks" : "+ Specify custom title"}
            </button>
          </div>

          {isCustom ? (
            <div className="mt-2">
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g. Distributed Systems Engineer, React Native Specialist..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-900/60 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm focus:outline-none focus:border-zinc-500 transition-colors"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ROLE_PRESETS.map((preset) => {
                const Icon = ICON_MAP[preset.icon] || Code2;
                const isSelected = config.rolePreset === preset.id && !isCustom;
                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSelectRole(preset.id)}
                    className={`cursor-pointer p-3.5 rounded-lg border transition-all flex items-start gap-3 select-none ${
                      isSelected
                        ? "bg-zinc-850 border-zinc-500 text-zinc-100 shadow-sm"
                        : "bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 text-zinc-300 hover:bg-zinc-900/80"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-zinc-700 text-zinc-100" : "bg-zinc-800/60 text-zinc-400"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold truncate leading-tight">
                        {preset.title}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 truncate">
                        {preset.id === "react-dev" ? "State, Hooks, Rendering" : "Core architectural concepts"}
                      </div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-zinc-300 shrink-0 mt-0.5" />}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Step 2: Seniority Level */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
            2. Seniority Level
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {EXPERIENCE_LEVELS.map((lvl) => {
              const isSelected = config.experienceLevel.startsWith(lvl.id);
              return (
                <div
                  key={lvl.id}
                  onClick={() => dispatch(updateConfig({ experienceLevel: `${lvl.id} Level` }))}
                  className={`cursor-pointer p-3.5 rounded-lg border transition-all select-none ${
                    isSelected
                      ? "bg-zinc-850 border-zinc-500 text-zinc-100 shadow-sm"
                      : "bg-zinc-900/40 border-zinc-800/80 hover:border-zinc-700 text-zinc-300 hover:bg-zinc-900/80"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-zinc-100">{lvl.label}</span>
                    {isSelected && <Check className="w-3 h-3 text-zinc-300" />}
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">{lvl.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Focus & Question Count */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Topic Focus */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
              3. Focus Area
            </label>
            <div className="space-y-1.5">
              {TOPIC_PRESETS.map((topic) => {
                const isSelected = config.topicFocus === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => dispatch(updateConfig({ topicFocus: topic }))}
                    className={`w-full text-left text-xs px-3 py-2 rounded-md border transition-all flex items-center justify-between ${
                      isSelected
                        ? "bg-zinc-800 border-zinc-600 text-zinc-100 font-medium"
                        : "bg-zinc-900/30 border-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
                    }`}
                  >
                    <span>{topic}</span>
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-zinc-300" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-5 bg-zinc-900/30 border border-zinc-800/80 rounded-lg p-4">
            <div>
              <div className="flex justify-between text-xs font-medium text-zinc-300 mb-2">
                <span>Questions count</span>
                <span className="font-mono text-zinc-100 font-semibold">{config.questionCount}</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={config.questionCount}
                onChange={(e) => dispatch(updateConfig({ questionCount: Number(e.target.value) }))}
                className="w-full h-1 bg-zinc-800 rounded appearance-none cursor-pointer accent-zinc-300"
              />
              <div className="flex justify-between text-[10px] text-zinc-400 mt-1 font-mono">
                <span>1</span>
                <span>3</span>
                <span>5</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-zinc-300 mb-2">
                <span>Time allowance per question</span>
                <span className="font-mono text-zinc-100 font-semibold">{config.timeLimitPerQuestionMinutes} min</span>
              </div>
              <input
                type="range"
                min="2"
                max="10"
                step="1"
                value={config.timeLimitPerQuestionMinutes}
                onChange={(e) =>
                  dispatch(updateConfig({ timeLimitPerQuestionMinutes: Number(e.target.value) }))
                }
                className="w-full h-1 bg-zinc-800 rounded appearance-none cursor-pointer accent-zinc-300"
              />
              <div className="flex justify-between text-[10px] text-zinc-400 mt-1 font-mono">
                <span>2m</span>
                <span>5m</span>
                <span>10m</span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert if any */}
        {loadingStatus === "failed" && error && (
          <div className="p-3.5 rounded-lg bg-zinc-900 border border-red-900/40 text-xs text-red-300 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-medium text-red-200">Error: </span>
              {error}
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-800/80">
          <div className="text-xs text-zinc-400">
            Selected: <span className="text-zinc-200 font-medium">{isCustom ? customTitle || "Custom Track" : selectedPreset.title}</span> • {config.experienceLevel.split(" ")[0]}
          </div>

          <button
            onClick={handleStart}
            disabled={loadingStatus === "loading"}
            className="w-full sm:w-auto px-6 py-2.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 font-medium text-xs tracking-tight flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm select-none"
          >
            {loadingStatus === "loading" ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-zinc-400 border-t-zinc-900 rounded-full animate-spin" />
                <span>Preparing Questions...</span>
              </>
            ) : (
              <>
                <span>Begin Assessment</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
