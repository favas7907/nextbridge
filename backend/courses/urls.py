from django.urls import path
from . import views

urlpatterns = [
    path('materials/', views.LearningMaterialListView.as_view(), name='material_list'),
    path('materials/create/', views.LearningMaterialCreateView.as_view(), name='material_create'),
    path('materials/<int:pk>/', views.LearningMaterialDetailView.as_view(), name='material_detail'),
    path('materials/<int:material_id>/complete/', views.CompleteMaterialView.as_view(), name='complete_material'),
    path('materials/<int:material_id>/publish/', views.PublishMaterialView.as_view(), name='publish_material'),
    path('faculty/my-materials/', views.FacultyMaterialsView.as_view(), name='faculty_materials'),
]