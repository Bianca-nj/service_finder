from django.db import models
from django.contrib.auth.models import AbstractUser


class CustomUser(AbstractUser): #user authentication functionallity
    role = models.CharField(
        max_length=10,
        choices=[
            ('Buyer', 'Buyer'),
            ('Seller', 'Seller'),
        ],
        default='Buyer'
    )

    def __str__(self):
        return self.username

class BuyerProfile(models.Model):
    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,  # This means that if the user is deleted, the associated profile will also be deleted.
        related_name='buyer_profile'
    )
    phone_number = models.CharField(max_length=15)
    location = models.CharField(max_length=100)
    profile_photo = models.ImageField(
        upload_to='profile_photos/',
        blank=True,
        null=True
    )

    def __str__(self):
        return self.user.username


class SellerProfile(models.Model):
    user = models.OneToOneField(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='seller_profile'
    )
    phone_number = models.CharField(max_length=15)
    location = models.CharField(max_length=100)
    profile_photo = models.ImageField(
        upload_to='profile_photos/',
        blank=True,
        null=True
    )
    service_description = models.TextField()

    def __str__(self):
        return self.user.username
