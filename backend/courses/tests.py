from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from django.contrib.auth import get_user_model
from .models import LearningMaterial
from users.models import StudentProfile

User = get_user_model()


class LearningMaterialTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        self.faculty = User.objects.create_user(
            email='faculty@test.com', username='faculty1',
            first_name='Faculty', last_name='User',
            password='TestPass123!', role='faculty'
        )
        self.student = User.objects.create_user(
            email='student@test.com', username='student1',
            first_name='Student', last_name='User',
            password='TestPass123!', role='student'
        )
        self.student_profile = StudentProfile.objects.get(user=self.student)

        self.material = LearningMaterial.objects.create(
            title='Python Basics',
            description='Learn Python fundamentals',
            material_type='article',
            uploaded_by=self.faculty,
            min_level=1,
            max_level=4,
            is_domain_specific=False,
            points_reward=50,
            is_published=True,
        )

    def test_student_can_view_materials(self):
        self.client.force_authenticate(user=self.student)
        res = self.client.get('/api/courses/materials/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_student_can_complete_material(self):
        self.client.force_authenticate(user=self.student)
        res = self.client.post(f'/api/courses/materials/{self.material.id}/complete/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.student_profile.refresh_from_db()
        self.assertEqual(self.student_profile.total_points, 50)

    def test_student_cannot_complete_twice(self):
        self.client.force_authenticate(user=self.student)
        self.client.post(f'/api/courses/materials/{self.material.id}/complete/')
        res = self.client.post(f'/api/courses/materials/{self.material.id}/complete/')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_faculty_can_upload_material(self):
        self.client.force_authenticate(user=self.faculty)
        data = {
            'title': 'New Material',
            'description': 'Test description',
            'material_type': 'video',
            'min_level': 1,
            'max_level': 3,
            'points_reward': 20,
        }
        res = self.client.post('/api/courses/materials/create/', data)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_student_cannot_upload_material(self):
        self.client.force_authenticate(user=self.student)
        data = {
            'title': 'Unauthorized', 'description': 'test',
            'material_type': 'article', 'min_level': 1,
            'max_level': 4, 'points_reward': 10,
        }
        res = self.client.post('/api/courses/materials/create/', data)
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)