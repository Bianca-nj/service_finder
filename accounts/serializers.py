
from rest_framework import serializers
from .models import CustomUser, BuyerProfile, SellerProfile



class BuyerRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True)
    phone_number = serializers.CharField(max_length=15)
    location = serializers.CharField(max_length=100)
    profile_photo = serializers.ImageField(
        required=False,
        allow_null=True
    )

    def create(self, validated_data):
        full_name = validated_data.pop('full_name')
        first_name, _, last_name = full_name.strip().partition(' ')

        password = validated_data.pop('password')
        profile_photo = validated_data.pop('profile_photo', None)

        phone_number = validated_data.pop('phone_number')
        location = validated_data.pop('location')

        user = CustomUser.objects.create_user( #creates a new user account with the provided data and hashes the password for security. It also sets the role of the user to 'Buyer'.
            **validated_data,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role='Buyer'
        )

        BuyerProfile.objects.create(  #creates a buyer profile record with no password hash
            user=user,
            phone_number=phone_number,
            location=location,
            profile_photo=profile_photo
        )

        return user


class SellerRegistrationSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True)
    phone_number = serializers.CharField(max_length=15)
    location = serializers.CharField(max_length=100)
    profile_photo = serializers.ImageField(
        required=False,
        allow_null=True
    )
    service_description = serializers.CharField()

    def create(self, validated_data):
        full_name = validated_data.pop('full_name')
        first_name, _, last_name = full_name.strip().partition(' ')

        password = validated_data.pop('password')
        profile_photo = validated_data.pop('profile_photo', None)

        phone_number = validated_data.pop('phone_number')
        location = validated_data.pop('location')
        service_description = validated_data.pop('service_description')

        user = CustomUser.objects.create_user(
            **validated_data,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role='Seller'
        )

        SellerProfile.objects.create(
            user=user,
            phone_number=phone_number,
            location=location,
            profile_photo=profile_photo,
            service_description=service_description
        )
        return user
        
class UserProfileSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150, required=False)
    username = serializers.CharField(max_length=150, required=False)
    email = serializers.EmailField(required=False)
    role = serializers.CharField(read_only=True)
    phone_number = serializers.CharField(max_length=15, required=False)
    location = serializers.CharField(max_length=100, required=False)
    profile_photo = serializers.ImageField(
        required=False,
        allow_null=True
    )
    service_description = serializers.CharField(required=False)

    def to_representation(self, user):
        profile = (
            user.buyer_profile
            if user.role == 'Buyer'
            else user.seller_profile
        )

        return {
            'full_name': f'{user.first_name} {user.last_name}'.strip(),
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'phone_number': profile.phone_number,
            'location': profile.location,
            'profile_photo': (
                self.context['request'].build_absolute_uri(
                    profile.profile_photo.url
                )
                if profile.profile_photo
                else None
            ),
            'service_description': (
                profile.service_description
                if user.role == 'Seller'
                else None
            ),
        }

    def update(self, user, validated_data):
        if 'full_name' in validated_data:
            first_name, _, last_name = (
                validated_data['full_name'].strip().partition(' ')
            )
            user.first_name = first_name
            user.last_name = last_name

        if 'email' in validated_data:
            user.email = validated_data['email']

        if 'username' in validated_data:
            user.username = validated_data['username']

        user.save()

        profile = (
            user.buyer_profile
            if user.role == 'Buyer'
            else user.seller_profile
        )

        for field in ['phone_number', 'location', 'profile_photo']:
            if field in validated_data:
                setattr(profile, field, validated_data[field])

        if user.role == 'Seller' and 'service_description' in validated_data:
            profile.service_description = validated_data['service_description']

        profile.save()

        return user

