from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("game/", views.game_view, name="game"),
    path("leaderboard/", views.leaderboard, name="leaderboard"),
    path("api/save_score/", views.save_score, name="save_score"),
    path("api/top_scores/", views.top_scores, name="top_scores"),
]
