from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import StudentProfile

User = get_user_model()


class AuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.register_url = '/api/auth/register/'
        self.login_url = '/api/auth/login/'

    def test_student_registration(self):
        data = {
            'email': 'student@test.com',
            'username': 'teststudent',
            'first_name': 'Test',
            'last_name': 'Student',
            'password': 'TestPass123!',
            'password2': 'TestPass123!',
            'role': 'student',
        }
        res = self.client.post(self.register_url, data)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', res.data)
        self.assertEqual(res.data['user']['role'], 'student')

    def test_login_success(self):
        User.objects.create_user(
            email='login@test.com', username='loginuser',
            first_name='Login', last_name='User',
            password='TestPass123!', role='student'
        )
        res = self.client.post(self.login_url, {
            'email': 'login@test.com', 'password': 'TestPass123!'
        })
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('access', res.data['tokens'])

    def test_login_wrong_password(self):
        User.objects.create_user(
            email='wrong@test.com', username='wronguser',
            first_name='Wrong', last_name='User',
            password='CorrectPass!', role='student'
        )
        res = self.client.post(self.login_url, {
            'email': 'wrong@test.com', 'password': 'WrongPass!'
        })
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_cannot_register_as_admin(self):
        data = {
            'email': 'admin@test.com', 'username': 'badactor',
            'first_name': 'Bad', 'last_name': 'Actor',
            'password': 'TestPass123!', 'password2': 'TestPass123!',
            'role': 'admin',
        }
        res = self.client.post(self.register_url, data)
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)


class MentorEligibilityTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='student@level.com', username='levelstudent',
            first_name='Level', last_name='Student',
            password='TestPass123!', role='student'
        )
        self.profile = StudentProfile.objects.get(user=self.user)

    def test_initial_level_is_one(self):
        self.assertEqual(self.profile.current_level, 1)
        self.assertFalse(self.profile.is_mentor_eligible)

    def test_level_progression_with_points(self):
        self.profile.add_points(100)
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.current_level, 2)

    def test_mentor_eligibility_at_level_7(self):
        # 1350 points = Level 7
        self.profile.add_points(1350)
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.current_level, 7)
        self.assertTrue(self.profile.is_mentor_eligible)

    def test_mentor_upgrade_requires_level_7(self):
        client = APIClient()
        client.force_authenticate(user=self.user)
        res = client.post('/api/auth/student/upgrade-to-mentor/', {'confirm': True})
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_mentor_upgrade_success_at_level_7(self):
        self.profile.add_points(1350)
        self.profile.refresh_from_db()
        client = APIClient()
        client.force_authenticate(user=self.user)
        res = client.post('/api/auth/student/upgrade-to-mentor/', {'confirm': True})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.role, 'mentor')