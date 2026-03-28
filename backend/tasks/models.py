from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class Task(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        SUBMITTED = 'submitted', 'Submitted'
        REVIEWED = 'reviewed', 'Reviewed'
        PASSED = 'passed', 'Passed'
        FAILED = 'failed', 'Failed'

    title = models.CharField(max_length=300)
    description = models.TextField()
    instructions = models.TextField()
    assigned_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name='assigned_tasks'
    )
    domain = models.ForeignKey(
        'domains.Domain', on_delete=models.SET_NULL, null=True, blank=True
    )
    min_level = models.IntegerField(default=1)
    max_level = models.IntegerField(default=4)
    is_domain_specific = models.BooleanField(default=False)
    points_reward = models.IntegerField(default=20)
    deadline = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} (Level {self.min_level}-{self.max_level})"

    class Meta:
        ordering = ['-created_at']


class TaskSubmission(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name='submissions')
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='task_submissions')
    submission_text = models.TextField()
    submission_file = models.FileField(upload_to='submissions/', blank=True, null=True)
    status = models.CharField(max_length=20, choices=Task.Status.choices, default='submitted')
    feedback = models.TextField(blank=True)
    points_awarded = models.IntegerField(default=0)
    reviewed_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_submissions'
    )
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ['task', 'student']

    def __str__(self):
        return f"{self.student.username} → {self.task.title} [{self.status}]"