from django.db import models
from django.conf import settings

class Category(models.Model):
    TYPE_CHOICES = [
        ('image', 'Imagen'),
        ('video', 'Video'),
    ]
    name = models.CharField(max_length=100)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    color_tag = models.CharField(max_length=50, blank=True, null=True)
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name

class MediaItem(models.Model):
    TYPE_CHOICES = [
        ('image', 'Imagen'),
        ('video', 'Video'),
    ]
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    file = models.FileField(upload_to='media_files/')
    thumbnail = models.ImageField(upload_to='thumbnails/', blank=True, null=True)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='items', null=True, blank=True)
    color_tag = models.CharField(max_length=50, blank=True, null=True)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    views = models.IntegerField(default=0)
    likes = models.IntegerField(default=0)
    
    def __str__(self):
        return self.title
    
    @property
    def file_url(self):
        return self.file.url if self.file else None