from django.urls import path

from . import views

urlpatterns = [
    path("posts/<int:pk>/vote/", views.vote_post),
    path("posts/<int:pk>/voters/", views.post_voters),
    path("comments/<int:pk>/vote/", views.vote_comment),

    path("notifications/", views.NotificationListView.as_view()),
    path("notifications/unread-count/", views.notification_unread_count),
    path("notifications/read-all/", views.notification_read_all),
    path("notifications/<int:pk>/read/", views.notification_read),

    path("posts/<int:pk>/report/", views.report_post),
    path("comments/<int:pk>/report/", views.report_comment),
    path("reports/", views.ReportListView.as_view()),
    path("reports/<int:pk>/", views.ReportDetailView.as_view()),
]
