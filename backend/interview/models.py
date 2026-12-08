import uuid
from django.db import models


class InterviewSession(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.CharField(max_length=255)
    experience_level = models.CharField(max_length=100)
    topic_focus = models.CharField(max_length=255)
    overall_score = models.IntegerField(default=0)
    verdict = models.CharField(max_length=255, blank=True, default="Pending Evaluation")
    summary_verdict = models.TextField(blank=True)
    
    # 4 Dimensional Metrics (1 to 10)
    technical_accuracy = models.IntegerField(default=0)
    architectural_depth = models.IntegerField(default=0)
    communication_score = models.IntegerField(default=0)
    edge_cases_score = models.IntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.role} ({self.experience_level}) - Score: {self.overall_score}"


class QuestionAnswer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.ForeignKey(
        InterviewSession,
        related_name="questions",
        on_delete=models.CASCADE
    )
    question_id_str = models.CharField(max_length=100, blank=True)
    title = models.CharField(max_length=255)
    prompt = models.TextField()
    category = models.CharField(max_length=255, blank=True)
    difficulty = models.CharField(max_length=100, blank=True)
    hint = models.TextField(blank=True)
    expected_keywords = models.JSONField(default=list, blank=True)
    ideal_answer = models.TextField(blank=True)

    # Candidate submission & grading
    candidate_answer = models.TextField(blank=True)
    score = models.IntegerField(default=0)
    strengths = models.JSONField(default=list, blank=True)
    improvements = models.JSONField(default=list, blank=True)
    matched_keywords = models.JSONField(default=list, blank=True)
    missing_keywords = models.JSONField(default=list, blank=True)

    def __str__(self):
        return f"{self.title} (Session: {self.session_id})"
