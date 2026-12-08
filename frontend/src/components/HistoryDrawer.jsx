import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { viewPastReport, deleteHistoryItem, clearAllHistory } from "../store/interviewSlice";
import { X, Trash2, Calendar, ChevronRight } from "lucide-react";

export const HistoryDrawer = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const { history } = useSelector((state) => state.interview);

  if (!isOpen) return null;

  const handleSelectSession = (session) => {
    dispatch(viewPastReport(session));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-sm bg-zinc-900 border-l border-zinc-800 p-5 sm:p-6 flex flex-col justify-between shadow-2xl">
          {/* Header */}
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-100">
                Past Assessments
              </h2>
              <button
                onClick={onClose}
                className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List */}
            <div className="mt-4 space-y-2 max-h-[75vh] overflow-y-auto pr-1">
              {history.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-xs">
                  No completed sessions saved yet.
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer group flex items-center justify-between gap-3"
                    onClick={() => handleSelectSession(item)}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-200 truncate group-hover:text-white transition-colors">
                        {item.role}
                      </div>
                      <div className="text-[11px] text-zinc-500 flex items-center gap-1.5 mt-0.5 font-mono">
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{item.experienceLevel.split(" ")[0]}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded text-xs font-mono font-medium bg-zinc-800 border border-zinc-700/60 text-zinc-300">
                        {item.overallScore}%
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(deleteHistoryItem(item.id));
                        }}
                        className="text-zinc-500 hover:text-red-400 p-1 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight className="w-3.5 h-3.5 text-zinc-500 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer */}
          {history.length > 0 && (
            <div className="pt-3 border-t border-zinc-800">
              <button
                onClick={() => dispatch(clearAllHistory())}
                className="w-full py-1.5 px-3 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60 text-xs transition-colors"
              >
                Clear assessment history
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
