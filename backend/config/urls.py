from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/courses/', include('courses.urls')),
    path('api/tasks/', include('tasks.urls')),
    path('api/domains/', include('domains.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)