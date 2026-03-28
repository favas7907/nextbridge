from rest_framework import serializers
from .models import LearningMaterial, MaterialCompletion
from users.serializers import UserSerializer


class LearningMaterialSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.SerializerMethodField()
    domain_name = serializers.SerializerMethodField()
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = LearningMaterial
        fields = [
            'id', 'title', 'description', 'material_type', 'content_url',
            'file', 'uploaded_by', 'uploaded_by_name', 'domain', 'domain_name',
            'min_level', 'max_level', 'is_domain_specific', 'points_reward',
            'is_published', 'is_completed', 'created_at'
        ]
        read_only_fields = ['uploaded_by', 'created_at']

    def get_uploaded_by_name(self, obj):
        return obj.uploaded_by.full_name if obj.uploaded_by else None

    def get_domain_name(self, obj):
        return obj.domain.name if obj.domain else None

    def get_is_completed(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.role == 'student':
            return MaterialCompletion.objects.filter(
                student=request.user, material=obj
            ).exists()
        return None


class MaterialCompletionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaterialCompletion
        fields = ['id', 'material', 'completed_at', 'points_earned']
        read_only_fields = ['completed_at', 'points_earned']