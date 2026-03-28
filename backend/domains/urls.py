from django.urls import path
from . import views

urlpatterns = [
    path('', views.DomainListCreateView.as_view(), name='domain_list'),
    path('<int:pk>/', views.DomainDetailView.as_view(), name='domain_detail'),
]