from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    security_question = models.CharField(max_length=200, default='Cual es tu color favorito?')
    security_answer = models.CharField(max_length=100)
    
    def __str__(self):
        return self.username