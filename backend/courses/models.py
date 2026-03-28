from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class LearningMaterial(models.Model):
    class MaterialType(models.TextChoices):
        VIDEO = 'video', 'Video'
        PDF = 'pdf', 'PDF'
        ARTICLE = 'article', 'Article'
        PRESENTATION = 'presentation', 'Presentation'

    title = models.CharField(max_length=300)
    description = models.TextField()
    material_type = models.CharField(max_length=30, choices=MaterialType.choices)
    content_url = models.URLField(blank=True)
    file = models.FileField(upload_to='materials/', blank=True, null=True)
    uploaded_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name='uploaded_materials'
    )
    domain = models.ForeignKey(
        'domains.Domain', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='materials'
    )
    # Level constraints
    min_level = models.IntegerField(default=1)
    max_level = models.IntegerField(default=4)
    is_domain_specific = models.BooleanField(default=False)
    points_reward = models.IntegerField(default=10)
    is_published = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} (Level {self.min_level}-{self.max_level})"

    class Meta:
        ordering = ['-created_at']


class MaterialCompletion(models.Model):
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='completions')
    material = models.ForeignKey(LearningMaterial, on_delete=models.CASCADE, related_name='completions')
    completed_at = models.DateTimeField(auto_now_add=True)
    points_earned = models.IntegerField(default=0)

    class Meta:
        unique_together = ['student', 'material']

    def __str__(self):
        return f"{self.student.username} completed {self.material.title}"