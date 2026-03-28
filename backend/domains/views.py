from rest_framework import generics, permissions
from .models import Domain
from .serializers import DomainSerializer
from users.permissions import IsAdmin


class DomainListCreateView(generics.ListCreateAPIView):
    serializer_class = DomainSerializer
    queryset = Domain.objects.filter(is_active=True)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAdmin()]
        return [permissions.IsAuthenticated()]


class DomainDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DomainSerializer
    queryset = Domain.objects.all()
    permission_classes = [IsAdmin]