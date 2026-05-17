from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.get_categories),
    path('categories/create/', views.create_category),
    path('categories/delete/<int:pk>/', views.delete_category),
    path('items/', views.get_media_items),
    path('upload/', views.upload_media),
    path('delete/<int:pk>/', views.delete_media),
    path('like/<int:pk>/', views.like_media),
]