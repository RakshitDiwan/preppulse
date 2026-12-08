import traceback
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .models import InterviewSession, QuestionAnswer
from .serializers import InterviewSessionSerializer, QuestionAnswerSerializer
from .services import groq_service


class GenerateQuestionsView(APIView):
    """
    POST /api/interview/generate/
    Generates dynamic interview questions via Groq AI and saves session skeleton to DB.
    """
    def post(self, request):
        data = request.data or {}
        is_custom = data.get("isCustomRole", False)
        custom_title = data.get("customRoleTitle", "").strip()
        role_preset = data.get("rolePreset", "react-dev")

        role_name = custom_title if (is_custom and custom_title) else role_preset
        seniority = data.get("experienceLevel", "Mid-Level")
        topic = data.get("topicFocus", "Core Architecture")
        count = int(data.get("questionCount", 3))

        try:
            questions_data = groq_service.generate_questions(
                role=role_name,
                seniority=seniority,
                topic=topic,
                count=count
            )

            # Persist session skeleton in DB
            session = InterviewSession.objects.create(
                role=role_name,
                experience_level=seniority,
                topic_focus=topic,
            )

            response_questions = []
            for idx, q in enumerate(questions_data):
                q_id_str = q.get("id") or f"q_{idx + 1}"
                qa = QuestionAnswer.objects.create(
                    session=session,
                    question_id_str=q_id_str,
                    title=q.get("title", f"Technical Scenario #{idx + 1}"),
                    prompt=q.get("prompt", ""),
                    category=q.get("category", topic),
                    difficulty=q.get("difficulty", seniority.split()[0]),
                    hint=q.get("hint", ""),
                    expected_keywords=q.get("expectedKeywords", []),
                    ideal_answer=q.get("idealAnswer", ""),
                )

                response_questions.append({
                    "id": str(qa.id),
                    "questionIdStr": q_id_str,
                    "sessionId": str(session.id),
                    "title": qa.title,
                    "prompt": qa.prompt,
                    "category": qa.category,
                    "difficulty": qa.difficulty,
                    "hint": qa.hint,
                    "expectedKeywords": qa.expected_keywords,
                    "idealAnswer": qa.ideal_answer,
                })

            return Response(response_questions, status=status.HTTP_200_OK)

        except Exception as e:
            traceback.print_exc()
            return Response(
                {"error": f"Failed to generate questions: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class EvaluateInterviewView(APIView):
    """
    POST /api/interview/evaluate/
    Evaluates submitted answers with Groq AI and updates DB records.
    """
    def post(self, request):
        data = request.data or {}
        config = data.get("config", {})
        questions = data.get("questions", [])
        answers = data.get("answers", {})

        role_name = (
            config.get("customRoleTitle")
            if config.get("isCustomRole")
            else config.get("rolePreset", "Software Engineer")
        )
        seniority = config.get("experienceLevel", "Mid-Level")

        # Prepare payload for AI director grading
        questions_payload = []
        for q in questions:
            q_id = q.get("id")
            ans_obj = answers.get(q_id, {})
            user_text = ans_obj.get("text", "") if isinstance(ans_obj, dict) else str(ans_obj)

            questions_payload.append({
                "questionId": q_id,
                "questionTitle": q.get("title"),
                "questionPrompt": q.get("prompt"),
                "expectedKeywords": q.get("expectedKeywords", []),
                "candidateAnswer": user_text or "No answer recorded.",
                "idealBenchmarkAnswer": q.get("idealAnswer", ""),
            })

        try:
            eval_result = groq_service.evaluate_interview(
                role=role_name,
                seniority=seniority,
                questions_data=questions_payload
            )

            overall_score = int(eval_result.get("overallScore", 75))
            verdict = eval_result.get("verdict", "Solid Candidate")
            summary_verdict = eval_result.get("summaryVerdict", "Solid technical demonstration.")
            metrics = eval_result.get("metrics", {})

            # Try to link to existing session in DB if sessionId exists
            session_id = questions[0].get("sessionId") if questions else None
            session = None
            if session_id:
                try:
                    session = InterviewSession.objects.get(id=session_id)
                except InterviewSession.DoesNotExist:
                    session = None

            if not session:
                session = InterviewSession.objects.create(
                    role=role_name,
                    experience_level=seniority,
                    topic_focus=config.get("topicFocus", "Core Architecture"),
                )

            # Update session metrics
            session.overall_score = overall_score
            session.verdict = verdict
            session.summary_verdict = summary_verdict
            session.technical_accuracy = int(metrics.get("technicalAccuracy", 8))
            session.architectural_depth = int(metrics.get("depth", 7))
            session.communication_score = int(metrics.get("communication", 8))
            session.edge_cases_score = int(metrics.get("edgeCases", 7))
            session.save()

            # Update individual question records
            raw_feedback_list = eval_result.get("feedbackList", [])
            feedback_output = []

            for idx, q in enumerate(questions):
                q_id = q.get("id")
                fb_item = raw_feedback_list[idx] if idx < len(raw_feedback_list) else {}
                user_text = answers.get(q_id, {}).get("text", "") if isinstance(answers.get(q_id), dict) else ""

                try:
                    qa = QuestionAnswer.objects.get(id=q_id)
                    qa.candidate_answer = user_text
                    qa.score = int(fb_item.get("score", 75))
                    qa.strengths = fb_item.get("strengths", [])
                    qa.improvements = fb_item.get("improvements", [])
                    qa.matched_keywords = fb_item.get("matchedKeywords", [])
                    qa.missing_keywords = fb_item.get("missingKeywords", [])
                    qa.save()
                except Exception:
                    pass

                feedback_output.append({
                    "questionId": q_id,
                    "questionTitle": q.get("title"),
                    "questionPrompt": q.get("prompt"),
                    "userAnswer": user_text or "No answer recorded.",
                    "score": int(fb_item.get("score", overall_score)),
                    "strengths": fb_item.get("strengths", []),
                    "improvements": fb_item.get("improvements", []),
                    "matchedKeywords": fb_item.get("matchedKeywords", []),
                    "missingKeywords": fb_item.get("missingKeywords", []),
                    "idealAnswer": q.get("idealAnswer") or fb_item.get("idealAnswer", ""),
                })

            response_data = {
                "id": str(session.id),
                "createdAt": session.created_at.isoformat(),
                "role": session.role,
                "experienceLevel": session.experience_level,
                "overallScore": session.overall_score,
                "verdict": session.verdict,
                "summaryVerdict": session.summary_verdict,
                "metrics": {
                    "technicalAccuracy": session.technical_accuracy,
                    "depth": session.architectural_depth,
                    "communication": session.communication_score,
                    "edgeCases": session.edge_cases_score,
                },
                "feedbackList": feedback_output,
            }

            return Response(response_data, status=status.HTTP_200_OK)

        except Exception as e:
            traceback.print_exc()
            return Response(
                {"error": f"Evaluation failed: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class SessionHistoryView(APIView):
    """
    GET /api/interview/history/
    Lists all past completed interview sessions.
    """
    def get(self, request):
        sessions = InterviewSession.objects.filter(overall_score__gt=0).order_by("-created_at")
        serializer = InterviewSessionSerializer(sessions, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class SessionDetailView(APIView):
    """
    GET /api/interview/sessions/<uuid:id>/
    DELETE /api/interview/sessions/<uuid:id>/
    """
    def get(self, request, id):
        try:
            session = InterviewSession.objects.get(id=id)
            serializer = InterviewSessionSerializer(session)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except InterviewSession.DoesNotExist:
            return Response({"error": "Session not found"}, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, id):
        try:
            session = InterviewSession.objects.get(id=id)
            session.delete()
            return Response({"status": "Deleted successfully"}, status=status.HTTP_200_OK)
        except InterviewSession.DoesNotExist:
            return Response({"error": "Session not found"}, status=status.HTTP_404_NOT_FOUND)
