const API_BASE_URL = "http://127.0.0.1:8000/api/interview";
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";

/**
 * Fallback browser-side Groq caller (used if Django backend is offline)
 */
async function callGroqDirect(apiKey, systemPrompt, userPrompt) {
  if (!apiKey) {
    throw new Error("Backend is offline and VITE_GROQ_API_KEY is not set in frontend/.env.");
  }
  const models = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"];
  let lastError = null;

  for (const model of models) {
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: { type: "json_object" },
          temperature: 0.6,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error("Empty response text");

      return JSON.parse(content);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to communicate with Groq AI.");
}

export const aiService = {
  /**
   * Generates interview questions.
   * Priority: Django REST API -> Browser Groq API fallback.
   */
  async generateQuestions(config) {
    // 1. Primary: Django REST Framework backend
    try {
      const response = await fetch(`${API_BASE_URL}/generate/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          return data;
        }
      }
    } catch {
      // Backend not running; fall through to browser Groq
    }

    // 2. Fallback: Direct Groq API call
    const roleName = config.isCustomRole
      ? config.customRoleTitle
      : config.rolePreset === "react-dev"
      ? "React & Frontend Engineer"
      : config.rolePreset === "django-drf"
      ? "Python & Django REST Framework Developer"
      : config.rolePreset === "fullstack"
      ? "Full-Stack Web Architect"
      : config.rolePreset === "system-design"
      ? "System Design & Distributed Scalability Engineer"
      : "Data Structures & Algorithms Specialist";

    const systemPrompt = `You are a Principal Technical Interviewer. Return ONLY a valid JSON object matching this schema:
{
  "questions": [
    {
      "id": "q_1",
      "category": "${config.topicFocus}",
      "difficulty": "${config.experienceLevel.split(" ")[0]}",
      "title": "Concise architectural problem title",
      "prompt": "Detailed real-world scenario and production challenge.",
      "expectedKeywords": ["Keyword1", "Keyword2", "Keyword3"],
      "hint": "Constructive architectural hint for the candidate.",
      "idealAnswer": "Comprehensive senior-level model answer."
    }
  ]
}`;

    const userPrompt = `Generate exactly ${config.questionCount || 3} unique scenario questions for ${roleName} (${config.experienceLevel}, focus: ${config.topicFocus}).`;

    const result = await callGroqDirect(GROQ_API_KEY, systemPrompt, userPrompt);
    const questionsArray = Array.isArray(result)
      ? result
      : result.questions || Object.values(result)[0];

    return (questionsArray || []).map((q, idx) => ({
      ...q,
      id: q.id || `q_${idx + 1}`,
    }));
  },

  /**
   * Evaluates submitted answers.
   * Priority: Django REST API -> Browser Groq API fallback.
   */
  async evaluateInterview({ config, questions, answers }) {
    // 1. Primary: Django REST Framework backend
    try {
      const response = await fetch(`${API_BASE_URL}/evaluate/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config, questions, answers }),
      });

      if (response.ok) {
        return await response.json();
      }
    } catch {
      // Backend not running; fall through to browser Groq
    }

    // 2. Fallback: Direct Groq API
    const roleName = config.isCustomRole
      ? config.customRoleTitle
      : config.rolePreset;

    const interviewContext = questions.map((q) => {
      const ans = answers[q.id]?.text || "No response provided.";
      return {
        questionId: q.id,
        questionTitle: q.title,
        questionPrompt: q.prompt,
        expectedKeywords: q.expectedKeywords,
        candidateAnswer: ans,
        idealBenchmarkAnswer: q.idealAnswer,
      };
    });

    const systemPrompt = `You are a Principal Engineering Director evaluating candidate answers.
Return ONLY a valid JSON object:
{
  "overallScore": 82,
  "verdict": "Strong Hire (Advanced) | Hire / Mid-Level Ready | Solid Candidate | Needs Fundamentals Review",
  "summaryVerdict": "2-3 sentences evaluating technical precision, architecture intuition, and growth areas.",
  "metrics": {
    "technicalAccuracy": 8,
    "communication": 9,
    "depth": 8,
    "edgeCases": 7
  },
  "feedbackList": [
    {
      "questionId": "q_1",
      "questionTitle": "title",
      "questionPrompt": "prompt",
      "userAnswer": "candidate text",
      "score": 85,
      "strengths": ["bullet 1"],
      "improvements": ["improvement 1"],
      "matchedKeywords": ["Key1"],
      "missingKeywords": ["MissingKey1"],
      "idealAnswer": "Ideal answer"
    }
  ]
}`;

    const userPrompt = `Role: ${roleName}, Level: ${config.experienceLevel}\nQuestions & Answers:\n${JSON.stringify(interviewContext, null, 2)}`;

    const evalResult = await callGroqDirect(GROQ_API_KEY, systemPrompt, userPrompt);
    const rawFeedback = evalResult.feedbackList || [];

    return {
      id: `eval_${Date.now()}`,
      createdAt: new Date().toISOString(),
      role: roleName,
      experienceLevel: config.experienceLevel,
      overallScore: evalResult.overallScore || 78,
      verdict: evalResult.verdict || "Hire / Mid-Level Ready",
      summaryVerdict: evalResult.summaryVerdict || "Solid technical foundations.",
      metrics: evalResult.metrics || {
        technicalAccuracy: 8,
        communication: 8,
        depth: 7,
        edgeCases: 7,
      },
      feedbackList: rawFeedback.map((item, idx) => ({
        ...item,
        questionId: questions[idx]?.id || item.questionId || `q_${idx + 1}`,
        questionTitle: questions[idx]?.title || item.questionTitle,
        questionPrompt: questions[idx]?.prompt || item.questionPrompt,
        userAnswer: answers[questions[idx]?.id]?.text || item.userAnswer || "No answer recorded.",
        idealAnswer: item.idealAnswer || questions[idx]?.idealAnswer,
      })),
    };
  },

  /**
   * Fetches past sessions from Django database
   */
  async fetchHistory() {
    try {
      const res = await fetch(`${API_BASE_URL}/history/`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Return null to use localStorage
    }
    return null;
  },
};
