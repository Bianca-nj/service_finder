from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    buyer_name = serializers.CharField(
        source='buyer.username',
        read_only=True
    )

    service_name = serializers.CharField(
        source='service.name',
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            'id',
            'buyer',
            'buyer_name',
            'service',
            'service_name',
            'booking_date',
            'message',
            'status',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'buyer',
            'status',
            'created_at',
        ]