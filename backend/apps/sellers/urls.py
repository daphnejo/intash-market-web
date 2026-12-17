from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ApplySellerView,
    MyApplicationsView,
    MySellerMembershipsView,
    SellerApplicationAdminViewSet,
)

app_name = 'sellers'

router = DefaultRouter()
router.register('applications/admin', SellerApplicationAdminViewSet, basename='application-admin')

urlpatterns = [
    path('applications/', ApplySellerView.as_view(), name='apply'),
    path('applications/mine/', MyApplicationsView.as_view(), name='my-applications'),
    path('me/', MySellerMembershipsView.as_view(), name='my-memberships'),
] + router.urls
