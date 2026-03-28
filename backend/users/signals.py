from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model

User = get_user_model()


@receiver(post_save, sender=User)
def create_student_profile_on_register(sender, instance, created, **kwargs):
    """
    Automatically create a StudentProfile when a new Student user is created
    through the Django admin (not via API — API handles this in the serializer).
    """
    from .models import StudentProfile
    if created and instance.role == 'student':
        StudentProfile.objects.get_or_create(user=instance)