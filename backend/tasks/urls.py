from django.urls import path
from . import views

urlpatterns = [
    path('', views.TaskListView.as_view(), name='task_list'),
    path('create/', views.TaskCreateView.as_view(), name='task_create'),
    path('<int:pk>/', views.TaskDetailView.as_view(), name='task_detail'),
    path('<int:task_id>/submit/', views.SubmitTaskView.as_view(), name='submit_task'),
    path('submissions/', views.AllSubmissionsView.as_view(), name='all_submissions'),
    path('submissions/mine/', views.StudentSubmissionsView.as_view(), name='my_submissions'),
    path('submissions/<int:submission_id>/review/', views.ReviewSubmissionView.as_view(), name='review_submission'),
]