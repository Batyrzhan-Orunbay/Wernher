from django.urls import path

from . import views

urlpatterns = [
    path("posts/", views.PostListCreateView.as_view()),
    path("posts/<int:pk>/", views.PostDetailView.as_view()),
    path("posts/<int:pk>/pin/", views.pin_post),
    path("posts/<int:pk>/repost/", views.repost_post),
    path("posts/<int:pk>/reposts/", views.post_reposts),
    path("posts/<int:pk>/bookmark/", views.bookmark_post),
    path("posts/<int:pk>/view/", views.view_post),

    path("me/bookmarks/", views.my_bookmarks),
    path("me/liked-posts/", views.my_liked_posts),

    path("media/upload/", views.media_upload),
    path("media/<int:pk>/", views.media_detail),

    path("tags/", views.TagListView.as_view()),
    path("tags/trending/", views.tags_trending),
    path("tags/<str:name>/", views.tag_detail),
    path("tags/<str:name>/posts/", views.tag_posts),

    path("branches/<slug:slug>/posts/", views.branch_posts),
    path("users/<str:username>/posts/", views.user_posts),
]
