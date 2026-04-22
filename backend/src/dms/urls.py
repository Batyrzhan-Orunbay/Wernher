from django.urls import path

from . import views

urlpatterns = [
    path("dms/", views.ConversationListCreateView.as_view()),
    path("dms/unread-count/", views.unread_total),
    path("dms/<int:pk>/", views.ConversationDetailView.as_view()),
    path("dms/<int:pk>/mute/", views.mute_conversation),
    path("dms/<int:pk>/read/", views.mark_read),
    path("dms/<int:pk>/messages/", views.MessageListCreateView.as_view()),
    path("dms/messages/<int:pk>/", views.MessageDetailView.as_view()),
    path("dms/messages/<int:pk>/react/", views.react),
]
