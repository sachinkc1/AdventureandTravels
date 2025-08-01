from django.contrib import admin
from .models import Package

@admin.register(Package)
class PackageAdmin(admin.ModelAdmin):
    list_display = ['name', 'location', 'duration', 'price']
    list_filter = ['location', 'duration']
    search_fields = ['name', 'location']
