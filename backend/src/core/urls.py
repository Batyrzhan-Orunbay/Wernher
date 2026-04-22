from django.urls import path

from . import views

urlpatterns = [
    path("feed/", views.FeedView.as_view()),
    path("feed/trending/", views.feed_trending),
    path("feed/explore/", views.feed_explore),
    path("search/", views.search),
]
