from . import views
from django.urls import path

urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("api/stats/", views.api_stats, name="api_stats")
]