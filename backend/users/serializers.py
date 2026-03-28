from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import StudentProfile, MentorProfile

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'username', 'first_name', 'last_name', 'password', 'password2', 'role']
        extra_kwargs = {
            'role': {'required': False}
        }

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return attrs

    def validate_role(self, value):
        # Users cannot self-register as admin or mentor
        if value in ['admin', 'mentor']:
            raise serializers.ValidationError("You cannot register with this role.")
        return value

    def create(self, validated_data):
        validated_data.pop('password2')
        password = validated_data.pop('password')
        role = validated_data.get('role', 'student')
        user = User.objects.create_user(password=password, **validated_data)
        if role == 'student':
            StudentProfile.objects.create(user=user)
        return user


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name',
            'full_name', 'role', 'bio', 'profile_picture', 'date_joined'
        ]
        read_only_fields = ['id', 'date_joined', 'role']


class StudentProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    level_label = serializers.SerializerMethodField()
    domain_name = serializers.SerializerMethodField()

    class Meta:
        model = StudentProfile
        fields = [
            'id', 'user', 'current_level', 'total_points',
            'is_mentor_eligible', 'domain', 'domain_name', 'level_label',
            'created_at', 'updated_at'
        ]

    def get_level_label(self, obj):
        if obj.current_level <= 4:
            return f"Level {obj.current_level} – General Learning"
        elif obj.current_level < 7:
            return f"Level {obj.current_level} – Domain Specific"
        else:
            return f"Level {obj.current_level} – Mentor Eligible ⭐"

    def get_domain_name(self, obj):
        return obj.domain.name if obj.domain else None


class MentorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = MentorProfile
        fields = ['id', 'user', 'mentees', 'expertise', 'activated_at']


class UpgradeMentorSerializer(serializers.Serializer):
    confirm = serializers.BooleanField()

    def validate_confirm(self, value):
        if not value:
            raise serializers.ValidationError("You must confirm the upgrade.")
        return value