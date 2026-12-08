from rest_framework import serializers
from .models import InterviewSession, QuestionAnswer


class QuestionAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuestionAnswer
        fields = [
            "id",
            "question_id_str",
            "title",
            "prompt",
            "category",
            "difficulty",
            "hint",
            "expected_keywords",
            "ideal_answer",
            "candidate_answer",
            "score",
            "strengths",
            "improvements",
            "matched_keywords",
            "missing_keywords",
        ]


class InterviewSessionSerializer(serializers.ModelSerializer):
    questions = QuestionAnswerSerializer(many=True, read_only=True)

    class Meta:
        model = InterviewSession
        fields = [
            "id",
            "role",
            "experience_level",
            "topic_focus",
            "overall_score",
            "verdict",
            "summary_verdict",
            "technical_accuracy",
            "architectural_depth",
            "communication_score",
            "edge_cases_score",
            "created_at",
            "questions",
        ]

