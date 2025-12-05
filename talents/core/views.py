from django.shortcuts import render, redirect
from .models import Talent

def ajouter_talent(request):
    if request.method == "POST":
        Talent.objects.create(
            nom=request.POST["nom"],
            email=request.POST["email"],
            competences=request.POST["competences"],
            techniques=request.POST["techniques"],
            langues=request.POST["langues"],
            projets=request.POST["projets"],
        )
        return redirect("carte")

    return render(request, "ajouter.html")

def carte(request):
    talents = Talent.objects.all().order_by("-date")
    return render(request, "carte.html", {"talents": talents})

