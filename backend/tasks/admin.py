from django.contrib import admin
from .models import Task, TaskSubmission


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'assigned_by', 'min_level', 'max_level',
        'is_domain_specific', 'points_reward', 'is_active', 'created_at'
    ]
    list_filter = ['is_active', 'is_domain_specific', 'min_level']
    search_fields = ['title', 'description']
    list_editable = ['is_active']


@admin.register(TaskSubmission)
class TaskSubmissionAdmin(admin.ModelAdmin):
    list_display = ['student', 'task', 'status', 'points_awarded', 'submitted_at', 'reviewed_by']
    list_filter = ['status', 'submitted_at']
    search_fields = ['student__username', 'task__title']
    readonly_fields = ['submitted_at']