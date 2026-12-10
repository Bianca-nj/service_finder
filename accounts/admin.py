from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import BuyerProfile, CustomUser, SellerProfile


admin.site.register(CustomUser, UserAdmin)
admin.site.register(BuyerProfile)
admin.site.register(SellerProfile)