from django.urls import path

from . import views

urlpatterns = [
    path("posts/<int:pk>/comments/", views.CommentListCreateView.as_view()),
    path("comments/<int:pk>/", views.CommentDetailView.as_view()),
    path("users/<str:username>/comments/", views.user_comments),
]
