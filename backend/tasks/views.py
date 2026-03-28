from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from django.db.models import Q
from .models import Task, TaskSubmission
from .serializers import TaskSerializer, TaskSubmissionSerializer, ReviewSubmissionSerializer
from users.permissions import IsAdminOrFaculty, IsStudentOrMentor, IsStudent


class TaskListView(generics.ListAPIView):
    serializer_class = TaskSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Task.objects.filter(is_active=True)

        if user.role == 'student':
            profile = user.student_profile
            level = profile.current_level
            if level <= 4:
                queryset = queryset.filter(
                    min_level__lte=level, max_level__gte=level, is_domain_specific=False
                )
            else:
                queryset = queryset.filter(
                    Q(is_domain_specific=False) |
                    Q(is_domain_specific=True, domain=profile.domain)
                ).filter(min_level__lte=level)

        return queryset

    def get_serializer_context(self):
        return {'request': self.request}


class TaskCreateView(generics.CreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [IsAdminOrFaculty]

    def perform_create(self, serializer):
        serializer.save(assigned_by=self.request.user)


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer
    queryset = Task.objects.all()

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [IsAdminOrFaculty()]


class SubmitTaskView(APIView):
    permission_classes = [IsStudent]

    def post(self, request, task_id):
        try:
            task = Task.objects.get(id=task_id, is_active=True)
        except Task.DoesNotExist:
            return Response({'error': 'Task not found.'}, status=404)

        if TaskSubmission.objects.filter(task=task, student=request.user).exists():
            return Response({'error': 'Already submitted.'}, status=400)

        serializer = TaskSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        submission = serializer.save(student=request.user, task=task, status='submitted')
        return Response(TaskSubmissionSerializer(submission).data, status=201)


class ReviewSubmissionView(APIView):
    permission_classes = [IsAdminOrFaculty]

    def patch(self, request, submission_id):
        try:
            submission = TaskSubmission.objects.get(id=submission_id)
        except TaskSubmission.DoesNotExist:
            return Response({'error': 'Submission not found.'}, status=404)

        serializer = ReviewSubmissionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        submission.status = data['status']
        submission.feedback = data['feedback']
        submission.points_awarded = data['points_awarded']
        submission.reviewed_by = request.user
        submission.reviewed_at = timezone.now()
        submission.save()

        # Award points to student if passed
        if data['status'] == 'passed' and data['points_awarded'] > 0:
            if hasattr(submission.student, 'student_profile'):
                submission.student.student_profile.add_points(data['points_awarded'])

        return Response({
            'message': 'Submission reviewed.',
            'submission': TaskSubmissionSerializer(submission).data
        })


class AllSubmissionsView(generics.ListAPIView):
    serializer_class = TaskSubmissionSerializer
    permission_classes = [IsAdminOrFaculty]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return TaskSubmission.objects.select_related('task', 'student').all()
        return TaskSubmission.objects.filter(
            task__assigned_by=self.request.user
        ).select_related('task', 'student')


class StudentSubmissionsView(generics.ListAPIView):
    serializer_class = TaskSubmissionSerializer
    permission_classes = [IsStudent]

    def get_queryset(self):
        return TaskSubmission.objects.filter(student=self.request.user)