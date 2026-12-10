
from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import TokenAuthentication
from rest_framework.response import Response
from rest_framework import status

from .models import Message
from .serializers import MessageSerializer
from bookings.models import Booking


@api_view(['GET', 'POST', 'PATCH'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def message_list(request):

    if request.method == 'GET':
        messages = Message.objects.filter(
            booking__buyer=request.user
        ) | Message.objects.filter(
            booking__service__seller=request.user
        )

        serializer = MessageSerializer(
            messages.order_by('created_at'),
            many=True
        )
        return Response(serializer.data)

    if request.method == 'POST':
        booking_id = request.data.get('booking')
        content = request.data.get('content')

        if not content or not content.strip():
            return Response(
                {"error": "Message cannot be empty."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            booking = Booking.objects.get(id=booking_id)
        except (Booking.DoesNotExist, ValueError, TypeError):
            return Response(
                {"error": "Booking not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if request.user not in [
            booking.buyer,
            booking.service.seller
        ]:
            return Response(
                {"error": "You cannot send messages for this booking."},
                status=status.HTTP_403_FORBIDDEN
            )

        if booking.status not in ['Accepted', 'Completed']:
            return Response(
                {"error": "Messaging is available after a booking is accepted."},
                status=status.HTTP_400_BAD_REQUEST
            )

        receiver = (
            booking.service.seller
            if request.user == booking.buyer
            else booking.buyer
        )

        message = Message.objects.create(
            booking=booking,
            sender=request.user,
            receiver=receiver,
            content=content.strip()
        )

        serializer = MessageSerializer(message)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    if request.method == 'PATCH':
        message_id = request.data.get('message_id')

        try:
            message = Message.objects.get(
                id=message_id,
                receiver=request.user
            )
        except (Message.DoesNotExist, ValueError, TypeError):
            return Response(
                {"error": "Message not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        message.is_read = True
        message.save()

        return Response({"message": "Message marked as read."})
