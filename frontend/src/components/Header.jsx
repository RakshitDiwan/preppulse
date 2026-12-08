import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetSession } from "../store/interviewSlice";
import { History, RotateCcw } from "lucide-react";

export const Header = ({ onOpenHistory }) => {
  const dispatch = useDispatch();
  const { stage, history } = useSelector((state) => state.interview);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-[#0d0f12]/90 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Brand */}
        <div
          onClick={() => dispatch(resetSession())}
          className="flex items-center gap-2.5 cursor-pointer select-none"
        >
          <div className="w-7 h-7 rounded-md bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-zinc-100 font-semibold text-xs tracking-tight">
            P
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-sm tracking-tight text-zinc-100">
              PrepPulse
            </span>
            <span className="text-xs text-zinc-400 hidden sm:inline">
              / Mock Technical Assessment
            </span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-300 bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-850 hover:text-white transition-colors"
          >
            <History className="w-3.5 h-3.5 text-zinc-400" />
            <span>History</span>
            {history.length > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300 text-[10px] font-mono">
                {history.length}
              </span>
            )}
          </button>

          {stage !== "setup" && (
            <button
              onClick={() => dispatch(resetSession())}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 border border-transparent hover:border-zinc-800 hover:bg-zinc-900 transition-colors"
            >
              <RotateCcw className="w-3 h-3 text-zinc-400" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
