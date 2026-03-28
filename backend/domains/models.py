from django.db import models


class Domain(models.Model):
    class Category(models.TextChoices):
        ENGINEERING = 'engineering', 'Engineering'
        SOFT_SKILLS = 'soft_skills', 'Soft Skills'
        MANAGEMENT = 'management', 'Management'

    name = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=50, choices=Category.choices)
    icon = models.CharField(max_length=50, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.category})"

    class Meta:
        ordering = ['category', 'name']