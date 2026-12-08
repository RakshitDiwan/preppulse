from django.urls import path
from .views import (
    GenerateQuestionsView,
    EvaluateInterviewView,
    SessionHistoryView,
    SessionDetailView,
)

urlpatterns = [
    path("generate/", GenerateQuestionsView.as_view(), name="generate-questions"),
    path("evaluate/", EvaluateInterviewView.as_view(), name="evaluate-interview"),
    path("history/", SessionHistoryView.as_view(), name="session-history"),
    path("sessions/<uuid:id>/", SessionDetailView.as_view(), name="session-detail"),
]

