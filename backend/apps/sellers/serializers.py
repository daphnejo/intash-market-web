from rest_framework import serializers

from .models import Seller, SellerApplication, SellerMember


class SellerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Seller
        fields = [
            'id', 'name', 'slug', 'description', 'contact_email', 'contact_phone',
            'is_platform', 'is_active', 'created_at',
        ]
        read_only_fields = fields


class SellerMemberSerializer(serializers.ModelSerializer):
    seller = SellerSerializer(read_only=True)

    class Meta:
        model = SellerMember
        fields = ['id', 'seller', 'role', 'created_at']
        read_only_fields = fields


class SellerApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerApplication
        fields = ['id', 'business_name', 'business_description', 'contact_email', 'contact_phone']
        read_only_fields = ['id']

    def create(self, validated_data):
        return SellerApplication.objects.create(
            applicant=self.context['request'].user, **validated_data
        )


class SellerApplicationSerializer(serializers.ModelSerializer):
    applicant_phone = serializers.CharField(source='applicant.phone', read_only=True)
    resulting_seller = SellerSerializer(read_only=True)

    class Meta:
        model = SellerApplication
        fields = [
            'id', 'applicant_phone', 'business_name', 'business_description',
            'contact_email', 'contact_phone', 'status', 'reviewed_by', 'reviewed_at',
            'rejection_reason', 'resulting_seller', 'created_at',
        ]
        read_only_fields = fields


class ApplicationRejectSerializer(serializers.Serializer):
    reason = serializers.CharField(required=False, allow_blank=True, default='')
