from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

urlpatterns = [
    path("auth/register/", views.register),
    path("auth/login/", views.login),
    path("auth/logout/", views.logout),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("auth/me/", views.me),
    path("auth/change-password/", views.change_password),

    path("users/", views.UserListView.as_view()),
    path("users/<str:username>/", views.UserDetailView.as_view()),
    path("users/<str:username>/followers/", views.FollowersListView.as_view()),
    path("users/<str:username>/following/", views.FollowingListView.as_view()),
    path("users/<str:username>/follow/", views.follow_user),
    path("users/<str:username>/block/", views.block_user),
]
