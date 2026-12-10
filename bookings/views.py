
from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import TokenAuthentication
from rest_framework.response import Response
from rest_framework import status

from .models import Booking
from .serializers import BookingSerializer


@api_view(['GET', 'POST', 'PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def booking_list(request, booking_id=None):

    # Get bookings
    if request.method == 'GET':
        if request.user.role == 'Buyer':
            bookings = Booking.objects.filter(buyer=request.user)
        else:
            bookings = Booking.objects.filter(
                service__seller=request.user
            )

        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)

    # Create a booking
    if request.method == 'POST':
        if request.user.role != 'Buyer':
            return Response(
                {"error": "Only buyers can make bookings."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = BookingSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save(buyer=request.user)
            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # Accept or reject a booking
    if request.method == 'PATCH':
        if request.user.role != 'Seller':
            return Response(
                {"error": "Only sellers can update bookings."},
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            booking = Booking.objects.get(
                id=booking_id,
                service__seller=request.user
            )
        except Booking.DoesNotExist:
            return Response(
                {"error": "Booking not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get('status')

        if new_status not in ['Accepted', 'Rejected']:
            return Response(
                {"error": "Invalid booking status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if booking.status != 'Pending':
            return Response(
                {"error": "This booking has already been processed."},
                status=status.HTTP_400_BAD_REQUEST
            )

        booking.status = new_status
        booking.save()

        serializer = BookingSerializer(booking)
        return Response(serializer.data)
