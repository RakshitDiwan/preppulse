import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setCurrentQuestionIndex,
  updateAnswer,
  gradeInterviewThunk,
} from "../store/interviewSlice";
import { useSpeech } from "../context/SpeechContext";
import { useToast } from "../context/ToastContext";
import {
  Clock,
  Mic,
  Square,
  Loader2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Code,
  List,
  Play,
  Pause,
} from "lucide-react";

export const InterviewStudio = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const {
    isRecording,
    isTranscribing,
    recordingSeconds,
    speechError,
    startRecording,
    stopRecording,
  } = useSpeech();

  const { questions, currentQuestionIndex, answers, config } = useSelector(
    (state) => state.interview
  );

  const currentQ = questions[currentQuestionIndex] || {
    id: "default",
    title: "Question",
    prompt: "",
    category: "General",
    difficulty: "Mid",
    hint: "",
    expectedKeywords: [],
  };

  const currentAnswer = answers[currentQ.id]?.text || "";
  const [showHint, setShowHint] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(
    (config.timeLimitPerQuestionMinutes || 4) * 60
  );
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const timerRef = useRef(null);
  const timeSpentRef = useRef(0);

  useEffect(() => {
    if (speechError) {
      addToast(speechError, "error", 6000);
    }
  }, [speechError, addToast]);

  useEffect(() => {
    setTimerSeconds((config.timeLimitPerQuestionMinutes || 4) * 60);
    setShowHint(false);
    timeSpentRef.current = 0;

    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      if (!isTimerPaused) {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
        timeSpentRef.current += 1;
      }
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [currentQuestionIndex, config.timeLimitPerQuestionMinutes, isTimerPaused]);

  const handleTextChange = (e) => {
    dispatch(
      updateAnswer({
        questionId: currentQ.id,
        text: e.target.value,
        timeSpentSeconds: timeSpentRef.current,
      })
    );
  };

  const handleToggleVoice = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording((transcribedText) => {
        const updated = currentAnswer
          ? `${currentAnswer.trim()}\n${transcribedText}`
          : transcribedText;
        dispatch(
          updateAnswer({
            questionId: currentQ.id,
            text: updated,
            timeSpentSeconds: timeSpentRef.current,
          })
        );
        addToast("Voice transcribed successfully", "info");
      });
    }
  };

  const handleInsertTemplate = (type) => {
    let snippet = "";
    if (type === "star") {
      snippet = `\n\n**Situation & Context:**\n[Describe the architecture or scenario]\n\n**Problem:**\n[Describe the performance bottleneck or failure]\n\n**Action:**\n[Specific decisions, algorithms, and code changes]\n\n**Result:**\n[Outcome, latency reduction, or trade-offs]\n`;
    } else if (type === "code") {
      snippet = `\n\`\`\`javascript\n// Architectural pseudocode\nfunction solution() {\n  // Implementation details\n}\n\`\`\`\n`;
    }
    const updated = (currentAnswer + snippet).trim();
    dispatch(updateAnswer({ questionId: currentQ.id, text: updated }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      dispatch(setCurrentQuestionIndex(currentQuestionIndex + 1));
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      dispatch(setCurrentQuestionIndex(currentQuestionIndex - 1));
    }
  };

  const handleSubmitInterview = () => {
    const answeredCount = Object.values(answers).filter(
      (a) => a.text && a.text.trim().length > 0
    ).length;

    if (answeredCount === 0) {
      addToast("Please write an answer before submitting", "error");
      return;
    }

    dispatch(gradeInterviewThunk());
  };

  const minutes = Math.floor(timerSeconds / 60);
  const seconds = timerSeconds % 60;
  const isTimeCritical = timerSeconds < 60;

  const recMin = Math.floor(recordingSeconds / 60);
  const recSec = recordingSeconds % 60;

  const words = currentAnswer.trim() ? currentAnswer.trim().split(/\s+/).length : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Top Session Bar */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-zinc-800/80">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {questions.map((q, idx) => {
              const isDone = answers[q.id]?.text?.trim().length > 0;
              const isCurrent = idx === currentQuestionIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => dispatch(setCurrentQuestionIndex(idx))}
                  className={`w-7 h-7 rounded text-xs font-mono font-medium transition-all ${
                    isCurrent
                      ? "bg-zinc-100 text-zinc-950 font-semibold"
                      : isDone
                      ? "bg-zinc-800 text-zinc-200 border border-zinc-700/60"
                      : "bg-zinc-900/60 text-zinc-500 hover:text-zinc-300 border border-zinc-800/80"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <span className="text-xs text-zinc-400 pl-2">
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-zinc-400 hidden sm:inline">{currentQ.category}</span>
          <span className="text-zinc-500 hidden sm:inline">•</span>

          {/* Clean Timer */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900 border font-mono text-xs ${
              isTimeCritical
                ? "border-amber-600/40 text-amber-300"
                : "border-zinc-800 text-zinc-300"
            }`}
          >
            <Clock className="w-3 h-3 text-zinc-400" />
            <span>
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <button
              onClick={() => setIsTimerPaused(!isTimerPaused)}
              className="text-zinc-500 hover:text-zinc-300 ml-1"
              title={isTimerPaused ? "Resume" : "Pause"}
            >
              {isTimerPaused ? <Play className="w-2.5 h-2.5" /> : <Pause className="w-2.5 h-2.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Question & Workspace */}
      <div className="space-y-6">
        {/* Question Prompt */}
        <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-lg p-5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
            Scenario {currentQuestionIndex + 1}
          </div>
          <h2 className="text-base sm:text-lg font-semibold text-zinc-100 mb-2 leading-snug">
            {currentQ.title}
          </h2>
          <p className="text-sm text-zinc-300 leading-relaxed font-normal whitespace-pre-line">
            {currentQ.prompt}
          </p>

          {currentQ.hint && (
            <div className="mt-3 pt-3 border-t border-zinc-800/60">
              <button
                onClick={() => setShowHint(!showHint)}
                className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? "Hide hint" : "Show architectural hint"}</span>
              </button>
              {showHint && (
                <div className="mt-2 text-xs text-zinc-400 bg-zinc-900/80 border border-zinc-800 p-3 rounded">
                  {currentQ.hint}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Editor Controls */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleInsertTemplate("star")}
                className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:border-zinc-700 transition-colors flex items-center gap-1.5"
              >
                <List className="w-3 h-3 text-zinc-400" />
                <span>STAR format</span>
              </button>
              <button
                type="button"
                onClick={() => handleInsertTemplate("code")}
                className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:border-zinc-700 transition-colors flex items-center gap-1.5"
              >
                <Code className="w-3 h-3 text-zinc-400" />
                <span>Code block</span>
              </button>
            </div>

            {/* Voice Dictate */}
            <div>
              <button
                type="button"
                onClick={handleToggleVoice}
                disabled={isTranscribing}
                className={`px-3 py-1 rounded border text-xs font-medium flex items-center gap-1.5 transition-all ${
                  isRecording
                    ? "bg-red-950/40 border-red-800/60 text-red-200"
                    : isTranscribing
                    ? "bg-zinc-800 border-zinc-700 text-zinc-300 cursor-wait"
                    : "bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-zinc-100 hover:border-zinc-700"
                }`}
              >
                {isTranscribing ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-zinc-400" />
                    <span>Transcribing audio...</span>
                  </>
                ) : isRecording ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                    <span>
                      Recording ({String(recMin).padStart(2, "0")}:{String(recSec).padStart(2, "0")}) • Stop
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3 h-3 text-zinc-400" />
                    <span>Dictate answer</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Answer Textarea */}
          <div className="relative">
            <textarea
              value={currentAnswer}
              onChange={handleTextChange}
              placeholder="Write your explanation here. Detail the underlying architecture, data structures, trade-offs, and failure recovery..."
              rows={11}
              className="w-full p-4 rounded-lg bg-zinc-900/40 border border-zinc-800 text-zinc-100 text-sm leading-relaxed placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors font-mono resize-y"
            />

            <div className="absolute bottom-3 right-3 text-[11px] font-mono text-zinc-500 pointer-events-none">
              {words} words • {currentAnswer.length} chars
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between gap-4">
          <button
            onClick={handlePrev}
            disabled={currentQuestionIndex === 0}
            className="px-3.5 py-2 rounded-md border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-medium transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2">
            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 rounded-md bg-zinc-800 hover:bg-zinc-750 text-zinc-200 border border-zinc-700/60 flex items-center gap-1 text-xs font-medium transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : null}

            <button
              onClick={handleSubmitInterview}
              className="px-5 py-2 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium transition-colors shadow-sm"
            >
              Finish & Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
