import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { aiService } from "../services/aiService";

const STORAGE_KEY = "preppulse_interview_history";

// Helper to load persisted history
const loadPersistedHistory = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const fetchQuestionsThunk = createAsyncThunk(
  "interview/fetchQuestions",
  async (config, { rejectWithValue }) => {
    try {
      const questions = await aiService.generateQuestions(config);
      return questions;
    } catch (err) {
      return rejectWithValue(err.message || "Failed to generate questions");
    }
  }
);

export const gradeInterviewThunk = createAsyncThunk(
  "interview/gradeInterview",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState().interview;
      const result = await aiService.evaluateInterview({
        config: state.config,
        questions: state.questions,
        answers: state.answers,
      });
      return result;
    } catch (err) {
      return rejectWithValue(err.message || "Evaluation failed");
    }
  }
);

const initialState = {
  stage: "setup", // 'setup' | 'interview' | 'grading' | 'report'
  config: {
    rolePreset: "react-dev",
    isCustomRole: false,
    customRoleTitle: "",
    experienceLevel: "Mid-Level (2-4 yrs)",
    topicFocus: "System Architecture & Core Mechanics",
    questionCount: 3,
    timeLimitPerQuestionMinutes: 4,
  },
  questions: [],
  currentQuestionIndex: 0,
  answers: {}, // { [qId]: { text: string, timeSpentSeconds: number } }
  evaluation: null,
  history: loadPersistedHistory(),
  loadingStatus: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const interviewSlice = createSlice({
  name: "interview",
  initialState,
  reducers: {
    setStage(state, action) {
      state.stage = action.payload;
    },
    updateConfig(state, action) {
      state.config = { ...state.config, ...action.payload };
    },
    setCurrentQuestionIndex(state, action) {
      state.currentQuestionIndex = action.payload;
    },
    updateAnswer(state, action) {
      const { questionId, text, timeSpentSeconds } = action.payload;
      const existing = state.answers[questionId] || { text: "", timeSpentSeconds: 0 };
      state.answers[questionId] = {
        ...existing,
        text: text !== undefined ? text : existing.text,
        timeSpentSeconds: timeSpentSeconds !== undefined ? timeSpentSeconds : existing.timeSpentSeconds,
      };
    },
    resetSession(state) {
      state.stage = "setup";
      state.questions = [];
      state.currentQuestionIndex = 0;
      state.answers = {};
      state.evaluation = null;
      state.loadingStatus = "idle";
      state.error = null;
    },
    viewPastReport(state, action) {
      state.evaluation = action.payload;
      state.stage = "report";
    },
    deleteHistoryItem(state, action) {
      const idToDelete = action.payload;
      state.history = state.history.filter((h) => h.id !== idToDelete);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history));
      } catch (e) {
        console.error(e);
      }
    },
    clearAllHistory(state) {
      state.history = [];
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        console.error(e);
      }
    },
  },
  extraReducers: (builder) => {
    // Generate questions
    builder.addCase(fetchQuestionsThunk.pending, (state) => {
      state.loadingStatus = "loading";
      state.error = null;
    });
    builder.addCase(fetchQuestionsThunk.fulfilled, (state, action) => {
      state.loadingStatus = "succeeded";
      state.questions = action.payload;
      state.currentQuestionIndex = 0;
      state.answers = {};
      state.stage = "interview";
    });
    builder.addCase(fetchQuestionsThunk.rejected, (state, action) => {
      state.loadingStatus = "failed";
      state.error = action.payload;
    });

    // Grade interview
    builder.addCase(gradeInterviewThunk.pending, (state) => {
      state.stage = "grading";
      state.loadingStatus = "loading";
      state.error = null;
    });
    builder.addCase(gradeInterviewThunk.fulfilled, (state, action) => {
      state.loadingStatus = "succeeded";
      state.evaluation = action.payload;
      state.stage = "report";

      // Append to history
      state.history.unshift(action.payload);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.history.slice(0, 15)));
      } catch (e) {
        console.error(e);
      }
    });
    builder.addCase(gradeInterviewThunk.rejected, (state, action) => {
      state.loadingStatus = "failed";
      state.stage = "interview";
      state.error = action.payload;
    });
  },
});

export const {
  setStage,
  updateConfig,
  setCurrentQuestionIndex,
  updateAnswer,
  resetSession,
  viewPastReport,
  deleteHistoryItem,
  clearAllHistory,
} = interviewSlice.actions;

export default interviewSlice.reducer;

