from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, email, username, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, username, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', User.Role.ADMIN)
        return self.create_user(email, username, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    class Role(models.TextChoices):
        ADMIN = 'admin', 'Admin'
        STUDENT = 'student', 'Student'
        FACULTY = 'faculty', 'Faculty'
        MENTOR = 'mentor', 'Mentor'

    email = models.EmailField(unique=True)
    username = models.CharField(max_length=150, unique=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.STUDENT)
    bio = models.TextField(blank=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)
    date_joined = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    def __str__(self):
        return f"{self.email} ({self.role})"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}"


class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    current_level = models.IntegerField(default=1)
    total_points = models.IntegerField(default=0)
    is_mentor_eligible = models.BooleanField(default=False)
    domain = models.ForeignKey(
        'domains.Domain',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='students'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def check_mentor_eligibility(self):
        """
        CORE RULE: Student becomes eligible for Mentor at Level 7
        """
        if self.current_level >= 7 and not self.is_mentor_eligible:
            self.is_mentor_eligible = True
            self.save(update_fields=['is_mentor_eligible'])
        return self.is_mentor_eligible

    def add_points(self, points):
        self.total_points += points
        self.update_level()
        self.save()

    def update_level(self):
        """
        Level progression:
        Level 1:    0  - 99  points
        Level 2:   100 - 249 points
        Level 3:   250 - 449 points
        Level 4:   450 - 699 points  (general content ends here)
        Level 5:   700 - 999 points  (domain-specific begins)
        Level 6:  1000 - 1349 points
        Level 7:  1350+ points       (mentor eligible)
        """
        thresholds = [0, 100, 250, 450, 700, 1000, 1350]
        new_level = 1
        for i, threshold in enumerate(thresholds):
            if self.total_points >= threshold:
                new_level = i + 1
        if new_level != self.current_level:
            self.current_level = new_level
            self.check_mentor_eligibility()

    def __str__(self):
        return f"Profile: {self.user.username} | Level {self.current_level}"


class MentorProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='mentor_profile')
    original_student_profile = models.OneToOneField(
        StudentProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='mentor_upgrade'
    )
    mentees = models.ManyToManyField(User, blank=True, related_name='mentors')
    expertise = models.TextField(blank=True)
    activated_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Mentor: {self.user.username}"