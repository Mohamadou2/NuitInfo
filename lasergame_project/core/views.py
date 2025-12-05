from django.shortcuts import render
from django.http import JsonResponse
from django.urls import reverse
from django.views.decorators.csrf import csrf_exempt
from .models import Score
import json

def home(request):
    return render(request, "home.html")

def game_view(request):
    return render(request, "game.html")

def leaderboard(request):
    return render(request, "leaderboard.html")

@csrf_exempt
def save_score(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            name = data.get("name", "Anonyme")[:100]
            score_value = int(data.get("score", 0))
            Score.objects.create(name=name, score=score_value)
            return JsonResponse({"status": "ok"})
        except Exception as e:
            return JsonResponse({"status":"error", "detail": str(e)}, status=400)
    return JsonResponse({"error": "POST only"}, status=400)

def top_scores(request):
    top = list(Score.objects.order_by('-score')[:10].values("name","score","date"))
    return JsonResponse({"top": top})

