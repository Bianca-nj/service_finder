from rest_framework import serializers
from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    seller_name = serializers.CharField(
        source='seller.username',
        read_only=True
    )

    class Meta:
        model = Service
        fields = [
            'id',
            'seller',
            'seller_name',
            'name',
            'description',
            'price',
            'is_negotiable',
            'location',
            'created_at',
        ]
        read_only_fields = ['id', 'seller', 'created_at']