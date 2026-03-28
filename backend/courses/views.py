from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from .models import LearningMaterial, MaterialCompletion
from .serializers import LearningMaterialSerializer, MaterialCompletionSerializer
from users.permissions import IsAdmin, IsFaculty, IsAdminOrFaculty, IsStudentOrMentor


class LearningMaterialListView(generics.ListAPIView):
    serializer_class = LearningMaterialSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = LearningMaterial.objects.filter(is_published=True)

        if user.role == 'student':
            profile = user.student_profile
            level = profile.current_level
            # Show materials appropriate for this level
            if level <= 4:
                # General content only
                queryset = queryset.filter(
                    min_level__lte=level, max_level__gte=level, is_domain_specific=False
                )
            else:
                # General + domain-specific
                queryset = queryset.filter(
                    Q(is_domain_specific=False) |
                    Q(is_domain_specific=True, domain=profile.domain)
                ).filter(min_level__lte=level)

        elif user.role in ['admin', 'faculty']:
            return LearningMaterial.objects.all()

        return queryset

    def get_serializer_context(self):
        return {'request': self.request}


class LearningMaterialCreateView(generics.CreateAPIView):
    serializer_class = LearningMaterialSerializer
    permission_classes = [IsAdminOrFaculty]

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)


class LearningMaterialDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = LearningMaterialSerializer
    queryset = LearningMaterial.objects.all()

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.IsAuthenticated()]
        return [IsAdminOrFaculty()]


class CompleteMaterialView(APIView):
    """
    Student marks a material as complete.
    Points are awarded and level is rechecked.
    """
    permission_classes = [IsStudentOrMentor]

    def post(self, request, material_id):
        try:
            material = LearningMaterial.objects.get(id=material_id, is_published=True)
        except LearningMaterial.DoesNotExist:
            return Response({'error': 'Material not found.'}, status=404)

        if request.user.role == 'student':
            profile = request.user.student_profile
            if MaterialCompletion.objects.filter(student=request.user, material=material).exists():
                return Response({'error': 'Already completed.'}, status=400)

            completion = MaterialCompletion.objects.create(
                student=request.user,
                material=material,
                points_earned=material.points_reward
            )
            profile.add_points(material.points_reward)

            return Response({
                'message': f'Material completed! +{material.points_reward} points.',
                'new_level': profile.current_level,
                'total_points': profile.total_points,
                'is_mentor_eligible': profile.is_mentor_eligible,
            })
        return Response({'error': 'Only students can complete materials.'}, status=403)


class FacultyMaterialsView(generics.ListAPIView):
    serializer_class = LearningMaterialSerializer
    permission_classes = [IsAdminOrFaculty]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return LearningMaterial.objects.all()
        return LearningMaterial.objects.filter(uploaded_by=self.request.user)


class PublishMaterialView(APIView):
    permission_classes = [IsAdminOrFaculty]

    def patch(self, request, material_id):
        try:
            if request.user.role == 'admin':
                material = LearningMaterial.objects.get(id=material_id)
            else:
                material = LearningMaterial.objects.get(id=material_id, uploaded_by=request.user)
        except LearningMaterial.DoesNotExist:
            return Response({'error': 'Not found or unauthorized.'}, status=404)

        material.is_published = not material.is_published
        material.save(update_fields=['is_published'])
        return Response({
            'message': f"Material {'published' if material.is_published else 'unpublished'}.",
            'is_published': material.is_published
        })