from django.urls import path

from . import views

urlpatterns = [
    path("branches/", views.BranchListCreateView.as_view()),
    path("branches/trending/", views.trending),
    path("branches/<slug:slug>/", views.BranchDetailView.as_view()),
    path("branches/<slug:slug>/subscribe/", views.subscribe),
    path("branches/<slug:slug>/moderators/", views.moderators),
]
