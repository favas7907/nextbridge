from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', views.MeView.as_view(), name='me'),
    path('student/profile/', views.StudentProfileView.as_view(), name='student_profile'),
    path('student/upgrade-to-mentor/', views.UpgradeMentorView.as_view(), name='upgrade_mentor'),
    path('admin/users/', views.AllUsersView.as_view(), name='all_users'),
    path('admin/users/<int:user_id>/role/', views.AdminUpdateUserRoleView.as_view(), name='update_role'),
    path('admin/student-profiles/', views.AllStudentProfilesView.as_view(), name='student_profiles'),
]