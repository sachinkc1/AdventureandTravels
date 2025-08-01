from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('packages/', views.packages, name='packages'),
    path('package/<int:package_id>/', views.package_detail, name='package_detail'),
    path('about/', views.about, name='about'),
    path('contact/', views.contact, name='contact'),
    path('book/<int:package_id>/', views.book_package, name='book_package'),
    path('admin-dashboard/', views.admin_dashboard, name='admin_dashboard'),

    path('export-data/', views.export_data, name='export_data'),
    path('bookings/', views.bookings_list, name='bookings_list'),
    path('login/', views.login_view, name='login'),
    path('register/', views.register_view, name='register'),
    path('api/register/', views.register_api, name='register_api'),
    path('dashboard/', views.user_dashboard, name='user_dashboard'),
    path('logout/', views.logout_view, name='logout'),
    path('edit-profile/', views.edit_profile, name='edit_profile'),
    path('change-password/', views.change_password, name='change_password'),
]