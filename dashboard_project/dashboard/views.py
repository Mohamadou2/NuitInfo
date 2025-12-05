from django.shortcuts import render
from django.http import JsonResponse
from django.contrib.auth.models import User
from .models import Visit
from django.utils import timezone

def dashboard(request):
    Visit.objects.create()

    visit_count = Visit.objects.count()
    user_count = User.objects.count()

    return render(request, "dashboard.html", {
        "user_count" : user_count,
        "visit_count" : visit_count,
    })

def api_stats(request):
    data = {
        "User": User.objects.count(),
        "Visit":Visit.objects.count()
    }
    return JsonResponse(data)



