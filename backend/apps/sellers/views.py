from rest_framework import generics, mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.users.permissions import HasPerm

from .models import SellerApplication, SellerMember
from .serializers import (
    ApplicationRejectSerializer,
    SellerApplicationCreateSerializer,
    SellerApplicationSerializer,
    SellerMemberSerializer,
)


class ApplySellerView(generics.CreateAPIView):
    """POST /api/v1/sellers/applications/ — submit a new seller application."""

    serializer_class = SellerApplicationCreateSerializer
    permission_classes = [permissions.IsAuthenticated]


class MyApplicationsView(generics.ListAPIView):
    """GET /api/v1/sellers/applications/mine/ — the current user's own applications."""

    serializer_class = SellerApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False) or not self.request.user.is_authenticated:
            return SellerApplication.objects.none()
        return SellerApplication.objects.filter(applicant=self.request.user).select_related(
            'reviewed_by', 'resulting_seller'
        )


class MySellerMembershipsView(generics.ListAPIView):
    """GET /api/v1/sellers/me/ — seller orgs the current user belongs to
    (what drives whether the seller-dashboard UI should be shown)."""

    serializer_class = SellerMemberSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, 'swagger_fake_view', False) or not self.request.user.is_authenticated:
            return SellerMember.objects.none()
        return SellerMember.objects.filter(user=self.request.user).select_related('seller')


class SellerApplicationAdminViewSet(
    mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet
):
    """Moderation view of seller applications, gated by the
    `users.review_seller_applications` permission.
    GET .../ (optionally ?status=pending), GET .../{id}/,
    POST .../{id}/approve/, POST .../{id}/reject/ (body: {"reason": "..."})."""

    queryset = SellerApplication.objects.select_related(
        'applicant', 'reviewed_by', 'resulting_seller'
    ).all()
    serializer_class = SellerApplicationSerializer
    permission_classes = [HasPerm('users.review_seller_applications')]
    filterset_fields = ['status']

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        application = self.get_object()
        try:
            application.approve(reviewed_by=request.user)
        except ValueError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(SellerApplicationSerializer(application).data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        serializer = ApplicationRejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        application = self.get_object()
        try:
            application.reject(
                reviewed_by=request.user, reason=serializer.validated_data['reason']
            )
        except ValueError as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(SellerApplicationSerializer(application).data)
