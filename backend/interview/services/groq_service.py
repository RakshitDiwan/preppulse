import os
import json
import httpx

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
MODELS = ["qwen/qwen3.8-27b", "openai/gpt-oss-120b", "openai/gpt-oss-20b"]


def call_groq(system_prompt: str, user_prompt: str) -> dict:
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        raise ValueError("GROQ_API_KEY is missing from environment.")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    last_error = None
    for model in MODELS:
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.6,
        }

        try:
            with httpx.Client(timeout=30.0) as client:
                response = client.post(GROQ_API_URL, headers=headers, json=payload)
                if response.status_code == 200:
                    data = response.json()
                    content = data["choices"][0]["message"]["content"]
                    return json.loads(content)
                else:
                    err_msg = response.text
                    last_error = f"Groq ({model}) status {response.status_code}: {err_msg}"
        except Exception as e:
            last_error = f"Groq request failed ({model}): {str(e)}"

    raise RuntimeError(last_error or "All Groq model attempts failed.")


def generate_questions(role: str, seniority: str, topic: str, count: int = 3) -> list:
    system_prompt = (
        "You are an elite Principal Technical Interviewer. "
        "Return ONLY a valid JSON object matching this schema:\n"
        "{\n"
        '  "questions": [\n'
        "    {\n"
        '      "id": "q_1",\n'
        f'      "category": "{topic}",\n'
        f'      "difficulty": "{seniority.split()[0]}",\n'
        '      "title": "Concise architectural problem title",\n'
        '      "prompt": "Detailed real-world scenario and production challenge.",\n'
        '      "expectedKeywords": ["Keyword1", "Keyword2", "Keyword3"],\n'
        '      "hint": "Constructive architectural hint for the candidate.",\n'
        '      "idealAnswer": "Comprehensive senior-level benchmark answer detailing mechanisms, trade-offs, and metrics."\n'
        "    }\n"
        "  ]\n"
        "}"
    )

    user_prompt = (
        f"Generate exactly {count} unique, highly challenging, scenario-driven interview questions for:\n"
        f"- Target Role: {role}\n"
        f"- Seniority Level: {seniority}\n"
        f"- Focus Area: {topic}\n"
        "Focus on system design, concurrency bottlenecks, state synchronization, or performance trade-offs."
    )

    result = call_groq(system_prompt, user_prompt)
    if isinstance(result, list):
        return result
    return result.get("questions", list(result.values())[0] if result else [])


def evaluate_interview(role: str, seniority: str, questions_data: list) -> dict:
    system_prompt = (
        "You are a Principal Engineering Director grading a technical interview. "
        "Return ONLY a valid JSON object matching this schema:\n"
        "{\n"
        '  "overallScore": 82,\n'
        '  "verdict": "Strong Hire (Advanced) | Hire / Mid-Level Ready | Solid Candidate | Needs Fundamentals Review",\n'
        '  "summaryVerdict": "2-3 sentences evaluating technical precision, architecture intuition, and growth areas.",\n'
        '  "metrics": {\n'
        '    "technicalAccuracy": 8,\n'
        '    "communication": 9,\n'
        '    "depth": 8,\n'
        '    "edgeCases": 7\n'
        "  },\n"
        '  "feedbackList": [\n'
        "    {\n"
        '      "questionId": "q_1",\n'
        '      "questionTitle": "title",\n'
        '      "questionPrompt": "prompt",\n'
        '      "userAnswer": "candidate text",\n'
        '      "score": 85,\n'
        '      "strengths": ["bullet point 1", "bullet point 2"],\n'
        '      "improvements": ["improvement 1", "improvement 2"],\n'
        '      "matchedKeywords": ["Key1", "Key2"],\n'
        '      "missingKeywords": ["MissingKey1"],\n'
        '      "idealAnswer": "AI Ideal Benchmark Answer"\n'
        "    }\n"
        "  ]\n"
        "}"
    )

    user_prompt = (
        f"Candidate Profile: Role: {role}, Seniority: {seniority}\n\n"
        f"Questions & Recorded Answers:\n{json.dumps(questions_data, indent=2)}\n\n"
        "Critically evaluate each candidate answer against the question requirements and ideal model answers."
    )

    return call_groq(system_prompt, user_prompt)

