from django.db import models
from django.contrib.auth.models import User
import pymysql
pymysql.install_as_MySQLdb()

class Package(models.Model):
    name = models.CharField(max_length=200)
    location = models.CharField(max_length=200)
    duration = models.IntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField()
    items_needed = models.TextField()
    hotel_name = models.CharField(max_length=200)
    hotel_details = models.TextField()
    activities = models.TextField()
    
    def __str__(self):
        return self.name

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    phone = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username} Profile"

class Booking(models.Model):
    package_name = models.CharField(max_length=200)
    customer_name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    travelers = models.CharField(max_length=10)
    travel_date = models.DateField()
    payment_method = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.customer_name} - {self.package_name}"