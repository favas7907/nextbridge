from django.contrib import admin
from .models import LearningMaterial, MaterialCompletion


@admin.register(LearningMaterial)
class LearningMaterialAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'material_type', 'uploaded_by', 'min_level',
        'max_level', 'is_domain_specific', 'points_reward', 'is_published'
    ]
    list_filter = ['material_type', 'is_published', 'is_domain_specific', 'min_level']
    search_fields = ['title', 'description']
    readonly_fields = ['created_at', 'updated_at']
    list_editable = ['is_published']

    actions = ['publish_materials', 'unpublish_materials']

    def publish_materials(self, request, queryset):
        queryset.update(is_published=True)
        self.message_user(request, f"{queryset.count()} materials published.")
    publish_materials.short_description = "Publish selected materials"

    def unpublish_materials(self, request, queryset):
        queryset.update(is_published=False)
        self.message_user(request, f"{queryset.count()} materials unpublished.")
    unpublish_materials.short_description = "Unpublish selected materials"


@admin.register(MaterialCompletion)
class MaterialCompletionAdmin(admin.ModelAdmin):
    list_display = ['student', 'material', 'points_earned', 'completed_at']
    list_filter = ['completed_at']
    search_fields = ['student__username', 'material__title']