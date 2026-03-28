from rest_framework import serializers
from .models import Task, TaskSubmission


class TaskSerializer(serializers.ModelSerializer):
    assigned_by_name = serializers.SerializerMethodField()
    domain_name = serializers.SerializerMethodField()
    submission_status = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'instructions',
            'assigned_by', 'assigned_by_name', 'domain', 'domain_name',
            'min_level', 'max_level', 'is_domain_specific',
            'points_reward', 'deadline', 'is_active', 'submission_status', 'created_at'
        ]
        read_only_fields = ['assigned_by', 'created_at']

    def get_assigned_by_name(self, obj):
        return obj.assigned_by.full_name if obj.assigned_by else None

    def get_domain_name(self, obj):
        return obj.domain.name if obj.domain else None

    def get_submission_status(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.role == 'student':
            sub = TaskSubmission.objects.filter(task=obj, student=request.user).first()
            return sub.status if sub else None
        return None


class TaskSubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    task_title = serializers.SerializerMethodField()

    class Meta:
        model = TaskSubmission
        fields = [
            'id', 'task', 'task_title', 'student', 'student_name',
            'submission_text', 'submission_file', 'status',
            'feedback', 'points_awarded', 'reviewed_by',
            'submitted_at', 'reviewed_at'
        ]
        read_only_fields = ['student', 'status', 'feedback', 'points_awarded', 'reviewed_by', 'reviewed_at']

    def get_student_name(self, obj):
        return obj.student.full_name

    def get_task_title(self, obj):
        return obj.task.title


class ReviewSubmissionSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['passed', 'failed'])
    feedback = serializers.CharField()
    points_awarded = serializers.IntegerField(min_value=0)