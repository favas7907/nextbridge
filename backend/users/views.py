from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model, authenticate
from .models import StudentProfile, MentorProfile
from .serializers import (
    RegisterSerializer, UserSerializer,
    StudentProfileSerializer, MentorProfileSerializer, UpgradeMentorSerializer
)
from .permissions import IsAdmin, IsStudent

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Registration successful.',
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        if not email or not password:
            return Response({'error': 'Email and password are required.'}, status=400)
        user = authenticate(request, username=email, password=password)
        if not user:
            return Response({'error': 'Invalid credentials.'}, status=401)
        if not user.is_active:
            return Response({'error': 'Account is deactivated.'}, status=403)
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Login successful.',
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


class LogoutView(APIView):
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Logged out successfully.'})
        except Exception:
            return Response({'error': 'Invalid token.'}, status=400)


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class StudentProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = StudentProfileSerializer
    permission_classes = [IsStudent]

    def get_object(self):
        return self.request.user.student_profile


class UpgradeMentorView(APIView):
    """
    MENTOR ELIGIBILITY ENDPOINT:
    Student who reached Level 7 can upgrade their role to Mentor.
    """
    permission_classes = [IsStudent]

    def post(self, request):
        profile = request.user.student_profile
        if not profile.is_mentor_eligible:
            return Response({
                'error': f'You are at Level {profile.current_level}. You need Level 7 to become a Mentor.'
            }, status=status.HTTP_403_FORBIDDEN)

        serializer = UpgradeMentorSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Upgrade role
        user = request.user
        user.role = 'mentor'
        user.save(update_fields=['role'])

        # Create mentor profile
        mentor_profile, _ = MentorProfile.objects.get_or_create(
            user=user,
            defaults={'original_student_profile': profile}
        )

        return Response({
            'message': 'Congratulations! You are now a Mentor.',
            'mentor_profile': MentorProfileSerializer(mentor_profile).data
        })


class AllUsersView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]
    queryset = User.objects.all()


class AdminUpdateUserRoleView(APIView):
    permission_classes = [IsAdmin]

    def patch(self, request, user_id):
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found.'}, status=404)
        role = request.data.get('role')
        if role not in ['admin', 'student', 'faculty', 'mentor']:
            return Response({'error': 'Invalid role.'}, status=400)
        user.role = role
        user.save(update_fields=['role'])
        return Response({'message': f"Role updated to {role}.", 'user': UserSerializer(user).data})


class AllStudentProfilesView(generics.ListAPIView):
    serializer_class = StudentProfileSerializer
    permission_classes = [IsAdmin]
    queryset = StudentProfile.objects.select_related('user', 'domain').all()