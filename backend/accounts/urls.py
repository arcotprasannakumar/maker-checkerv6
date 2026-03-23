from django.urls import path

from .views import CheckerOptionsView, MeView, RegisterView, UserListView


urlpatterns = [
    path("me/", MeView.as_view(), name="auth-me"),
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("users/", UserListView.as_view(), name="auth-users"),
    path("checker-options/", CheckerOptionsView.as_view(), name="auth-checker-options"),
]
