from django.db import models

class Talent(models.Model):
    nom = models.CharField(max_length=100)
    email = models.EmailField()
    competences = models.TextField()
    techniques = models.TextField(blank=True)
    langues = models.TextField(blank=True)
    projets = models.TextField(blank=True)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.nom
