from django.shortcuts import render, get_object_or_404
from django.contrib.auth.decorators import login_required
from .models import Package

# Sample Nepal packages data
NEPAL_PACKAGES = [
    {
        'id': 1,
        'name': 'Everest Base Camp Trek',
        'location': 'Everest Region, Nepal',
        'duration': 14,
        'price': 45000,
        'description': 'Trek to the base camp of the world\'s highest mountain',
        'items_needed': 'Trekking boots, Warm clothes, Sleeping bag, Trekking poles, Headlamp, Water bottles',
        'hotel_name': 'Tea Houses along the route',
        'hotel_details': 'Basic mountain lodges with shared facilities, warm meals included',
        'activities': 'Trekking, Mountain views, Sherpa culture, Monastery visits'
    },
    {
        'id': 2,
        'name': 'Annapurna Circuit Trek',
        'location': 'Annapurna Region, Nepal',
        'duration': 12,
        'price': 35000,
        'description': 'Complete circuit around the Annapurna massif',
        'items_needed': 'Trekking gear, Warm clothing, Rain jacket, First aid kit, Sunglasses',
        'hotel_name': 'Mountain Lodges',
        'hotel_details': 'Comfortable lodges with hot meals and basic amenities',
        'activities': 'High altitude trekking, Thorong La Pass, Hot springs, Local culture'
    },
    {
        'id': 3,
        'name': 'Kathmandu Valley Tour',
        'location': 'Kathmandu, Nepal',
        'duration': 5,
        'price': 15000,
        'description': 'Explore UNESCO World Heritage sites in Kathmandu',
        'items_needed': 'Comfortable walking shoes, Camera, Light backpack, Sunscreen',
        'hotel_name': 'Hotel Yak & Yeti',
        'hotel_details': '5-star luxury hotel in Durbar Marg with all modern amenities',
        'activities': 'Temple visits, Palace tours, Local markets, Cultural shows'
    },
    {
        'id': 4,
        'name': 'Pokhara Lake Adventure',
        'location': 'Pokhara, Nepal',
        'duration': 7,
        'price': 25000,
        'description': 'Adventure activities around beautiful Phewa Lake',
        'items_needed': 'Swimming gear, Adventure clothes, Waterproof bag, Comfortable shoes',
        'hotel_name': 'Temple Tree Resort',
        'hotel_details': 'Lakeside resort with mountain views and spa facilities',
        'activities': 'Paragliding, Boating, Zip-lining, Cave exploration, Sunrise viewing'
    },
    {
        'id': 5,
        'name': 'Chitwan Safari',
        'location': 'Chitwan National Park, Nepal',
        'duration': 4,
        'price': 18000,
        'description': 'Wildlife safari in Nepal\'s premier national park',
        'items_needed': 'Binoculars, Insect repellent, Neutral colored clothes, Hat, Camera',
        'hotel_name': 'Jungle Safari Lodge',
        'hotel_details': 'Eco-friendly lodge inside the national park with guided activities',
        'activities': 'Elephant safari, Jeep safari, Bird watching, Canoe ride, Cultural dance'
    },
    {
        'id': 6,
        'name': 'Langtang Valley Trek',
        'location': 'Langtang Region, Nepal',
        'duration': 10,
        'price': 28000,
        'description': 'Trek through the beautiful Langtang valley',
        'items_needed': 'Trekking equipment, Warm layers, Waterproof jacket, Trekking boots',
        'hotel_name': 'Local Tea Houses',
        'hotel_details': 'Traditional mountain lodges with local hospitality and meals',
        'activities': 'Mountain trekking, Yak cheese factory visit, Tamang culture, Glacier views'
    }
]

def home(request):
    packages = NEPAL_PACKAGES[:3]  # Show first 3 packages on home
    return render(request, 'home.html', {'packages': packages})

def packages(request):
    return render(request, 'packages.html', {'packages': NEPAL_PACKAGES})

def package_detail(request, package_id):
    package = next((p for p in NEPAL_PACKAGES if p['id'] == package_id), None)
    if not package:
        return render(request, '404.html')
    return render(request, 'package_detail.html', {'package': package})

def about(request):
    return render(request, 'about.html')

from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.shortcuts import redirect
from django.contrib import messages
from django.contrib.auth.models import User
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .models import UserProfile
import json
import re

def login_view(request):
    if request.method == 'POST':
        email = request.POST.get('username', '').strip()  # Using email as username
        password = request.POST.get('password', '')
        
        print(f"Login attempt - Email: {email}")
        
        if not email or not password:
            messages.error(request, 'Please enter both email and password')
        else:
            # Try to find user by email
            try:
                user_obj = User.objects.get(email=email)
                user = authenticate(request, username=user_obj.username, password=password)
                
                if user is not None:
                    login(request, user)
                    print(f"User logged in successfully: {user.username}")
                    
                    # Redirect to next page if specified, otherwise to dashboard
                    next_url = request.GET.get('next') or request.POST.get('next')
                    if next_url:
                        return redirect(next_url)
                    elif user.is_staff:
                        return redirect('admin_dashboard')
                    else:
                        return redirect('user_dashboard')
                else:
                    messages.error(request, 'Invalid email or password')
            except User.DoesNotExist:
                messages.error(request, 'No account found with this email address')
            except Exception as e:
                print(f"Login error: {str(e)}")
                messages.error(request, 'An error occurred during login')
    
    return render(request, 'login.html')

def register_view(request):
    if request.method == 'POST':
        # Handle form submission
        full_name = request.POST.get('fullName', '').strip()
        email = request.POST.get('email', '').strip().lower()
        phone = request.POST.get('phone', '').strip()
        password = request.POST.get('password', '')
        confirm_password = request.POST.get('confirmPassword', '')
        terms = request.POST.get('terms')
        
        print(f"Registration attempt - Name: {full_name}, Email: {email}, Phone: {phone}")
        
        # Validation
        if not full_name:
            messages.error(request, 'Full name is required')
        elif not email:
            messages.error(request, 'Email is required')
        elif not re.match(r'^[^@]+@[^@]+\.[^@]+$', email):
            messages.error(request, 'Please enter a valid email address')
        elif User.objects.filter(email=email).exists():
            messages.error(request, 'An account with this email already exists')
        elif not phone:
            messages.error(request, 'Phone number is required')
        elif not password:
            messages.error(request, 'Password is required')
        elif len(password) < 8:
            messages.error(request, 'Password must be at least 8 characters long')
        elif password != confirm_password:
            messages.error(request, 'Passwords do not match')
        elif not terms:
            messages.error(request, 'You must agree to the terms and conditions')
        else:
            try:
                # Create user
                user = User.objects.create_user(
                    username=email,
                    email=email,
                    password=password,
                    first_name=full_name.split()[0] if full_name.split() else '',
                    last_name=' '.join(full_name.split()[1:]) if len(full_name.split()) > 1 else ''
                )
                
                # Create user profile
                UserProfile.objects.create(
                    user=user,
                    phone=phone
                )
                
                print(f"User created successfully: {user.username}")
                messages.success(request, 'Registration successful! You can now log in.')
                
                # Redirect to next page if specified, otherwise to login
                next_url = request.GET.get('next')
                if next_url:
                    return redirect('login' + '?next=' + next_url)
                return redirect('login')
            except Exception as e:
                print(f"Registration error: {str(e)}")
                messages.error(request, f'Registration failed: {str(e)}')
    
    return render(request, 'register.html')

@require_http_methods(["POST"])
def register_api(request):
    print(f"Registration request received: {request.POST}")
    try:
        # Get form data
        full_name = request.POST.get('fullName', '').strip()
        email = request.POST.get('email', '').strip().lower()
        phone = request.POST.get('phone', '').strip()
        password = request.POST.get('password', '')
        confirm_password = request.POST.get('confirmPassword', '')
        terms = request.POST.get('terms')
        
        print(f"Form data - Name: {full_name}, Email: {email}, Phone: {phone}, Terms: {terms}")
        
        errors = {}
        
        # Validate full name
        if not full_name:
            errors['fullName'] = 'Full name is required'
        elif len(full_name) < 2:
            errors['fullName'] = 'Full name must be at least 2 characters long'
        
        # Validate email
        if not email:
            errors['email'] = 'Email address is required'
        elif not re.match(r'^[^@]+@[^@]+\.[^@]+$', email):
            errors['email'] = 'Please enter a valid email address'
        elif User.objects.filter(email=email).exists():
            errors['email'] = 'An account with this email already exists'
        
        # Validate phone
        if not phone:
            errors['phone'] = 'Phone number is required'
        elif not re.match(r'^[\d\s\-\+\(\)]+$', phone):
            errors['phone'] = 'Please enter a valid phone number'
        
        # Validate password
        if not password:
            errors['password'] = 'Password is required'
        elif len(password) < 8:
            errors['password'] = 'Password must be at least 8 characters long'
        elif not re.search(r'[A-Z]', password):
            errors['password'] = 'Password must contain at least one uppercase letter'
        elif not re.search(r'[a-z]', password):
            errors['password'] = 'Password must contain at least one lowercase letter'
        elif not re.search(r'\d', password):
            errors['password'] = 'Password must contain at least one number'
        elif not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            errors['password'] = 'Password must contain at least one special character'
        
        # Validate confirm password
        if not confirm_password:
            errors['confirmPassword'] = 'Please confirm your password'
        elif password != confirm_password:
            errors['confirmPassword'] = 'Passwords do not match'
        
        # Validate terms
        if terms != 'on':
            errors['terms'] = 'You must agree to the terms and conditions'
        
        # Check if username already exists
        username = email  # Use email as username
        if User.objects.filter(username=username).exists():
            errors['email'] = 'An account with this email already exists'
        
        if errors:
            return JsonResponse({'success': False, 'errors': errors}, status=400)
        
        # Create user
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=full_name.split()[0] if full_name.split() else '',
            last_name=' '.join(full_name.split()[1:]) if len(full_name.split()) > 1 else ''
        )
        
        # Create user profile with phone number
        UserProfile.objects.create(
            user=user,
            phone=phone
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Registration successful! You can now log in with your credentials.'
        })
        
    except Exception as e:
        print(f"Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        return JsonResponse({
            'success': False,
            'message': f'An error occurred during registration: {str(e)}'
        }, status=500)

def contact(request):
    return render(request, 'contact.html')

from .models import Booking

@login_required
def book_package(request, package_id):
    package = next((p for p in NEPAL_PACKAGES if p['id'] == package_id), None)
    if not package:
        return render(request, '404.html')
    
    # Get user profile for phone number
    try:
        user_profile = UserProfile.objects.get(user=request.user)
    except UserProfile.DoesNotExist:
        user_profile = None
    
    if request.method == 'POST':
        # Use logged-in user's information automatically
        booking = Booking.objects.create(
            package_name=package['name'],
            customer_name=f"{request.user.first_name} {request.user.last_name}".strip() or request.user.username,
            email=request.user.email,
            phone=user_profile.phone if user_profile else request.POST.get('phone', ''),
            travelers=request.POST['travelers'],
            travel_date=request.POST['travel_date'],
            payment_method=request.POST['payment_method']
        )
        messages.success(request, f'Booking confirmed for {package["name"]}!')
        return render(request, 'booking_success.html', {'package': package, 'booking': booking})
    
    context = {
        'package': package,
        'user': request.user,
        'user_profile': user_profile
    }
    return render(request, 'booking.html', context)

from django.contrib.auth.decorators import login_required
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.models import User
from django.http import HttpResponse
import csv

@login_required
@staff_member_required
def admin_dashboard(request):
    # Get real data from database
    total_users = User.objects.filter(is_staff=False).count()  # Only regular users
    total_packages = len(NEPAL_PACKAGES)
    total_bookings = Booking.objects.count()
    recent_bookings = Booking.objects.order_by('-created_at')[:5]
    
    # Calculate revenue from bookings
    total_revenue = 0
    for booking in Booking.objects.all():
        package = next((p for p in NEPAL_PACKAGES if p['name'] == booking.package_name), None)
        if package:
            total_revenue += package['price']
    
    context = {
        'total_packages': total_packages,
        'total_bookings': total_bookings,
        'total_users': total_users,
        'total_revenue': total_revenue,
        'recent_bookings': recent_bookings
    }
    return render(request, 'admin_dashboard.html', context)

@login_required
@staff_member_required
def export_data(request):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="bookings_data.csv"'
    
    writer = csv.writer(response)
    writer.writerow(['Package Name', 'Customer Name', 'Email', 'Phone', 'Travelers', 'Travel Date', 'Payment Method', 'Booking Date'])
    
    for booking in Booking.objects.all():
        writer.writerow([
            booking.package_name,
            booking.customer_name,
            booking.email,
            booking.phone,
            booking.travelers,
            booking.travel_date,
            booking.payment_method,
            booking.created_at.strftime('%Y-%m-%d')
        ])
    
    return response

@login_required
@staff_member_required
def bookings_list(request):
    bookings = Booking.objects.all().order_by('-created_at')
    total_bookings = bookings.count()
    
    # Group bookings by package
    bookings_by_package = {}
    total_revenue = 0
    total_travelers = 0
    
    for booking in bookings:
        package_name = booking.package_name
        if package_name not in bookings_by_package:
            bookings_by_package[package_name] = []
        bookings_by_package[package_name].append(booking)
        
        # Calculate revenue
        package = next((p for p in NEPAL_PACKAGES if p['name'] == booking.package_name), None)
        if package:
            total_revenue += package['price']
        
        # Count travelers
        try:
            travelers = int(booking.travelers.replace('+', ''))
            total_travelers += travelers
        except:
            total_travelers += 1
    
    context = {
        'bookings_by_package': bookings_by_package,
        'total_bookings': total_bookings,
        'total_revenue': total_revenue,
        'total_travelers': total_travelers
    }
    return render(request, 'bookings_list.html', context)

@login_required
def user_dashboard(request):
    user = request.user
    try:
        user_profile = UserProfile.objects.get(user=user)
    except UserProfile.DoesNotExist:
        user_profile = None
    
    # Get user's bookings
    user_bookings = Booking.objects.filter(email=user.email).order_by('-created_at')
    
    # Calculate user stats
    total_bookings = user_bookings.count()
    total_spent = 0
    for booking in user_bookings:
        package = next((p for p in NEPAL_PACKAGES if p['name'] == booking.package_name), None)
        if package:
            total_spent += package['price']
    
    context = {
        'user': user,
        'user_profile': user_profile,
        'user_bookings': user_bookings,
        'total_bookings': total_bookings,
        'total_spent': total_spent,
    }
    return render(request, 'user_dashboard.html', context)

def logout_view(request):
    logout(request)
    messages.success(request, 'You have been logged out successfully.')
    return redirect('home')

@login_required
def edit_profile(request):
    user = request.user
    try:
        user_profile = UserProfile.objects.get(user=user)
    except UserProfile.DoesNotExist:
        user_profile = UserProfile.objects.create(user=user)
    
    if request.method == 'POST':
        # Update user information
        first_name = request.POST.get('first_name', '').strip()
        last_name = request.POST.get('last_name', '').strip()
        email = request.POST.get('email', '').strip()
        phone = request.POST.get('phone', '').strip()
        
        # Validate email uniqueness
        if email != user.email and User.objects.filter(email=email).exists():
            messages.error(request, 'This email is already in use by another account.')
        else:
            # Update user
            user.first_name = first_name
            user.last_name = last_name
            user.email = email
            user.username = email  # Keep username in sync with email
            user.save()
            
            # Update profile
            user_profile.phone = phone
            user_profile.save()
            
            messages.success(request, 'Profile updated successfully!')
            return redirect('user_dashboard')
    
    context = {
        'user': user,
        'user_profile': user_profile
    }
    return render(request, 'edit_profile.html', context)

@login_required
def change_password(request):
    if request.method == 'POST':
        current_password = request.POST.get('current_password')
        new_password = request.POST.get('new_password')
        confirm_password = request.POST.get('confirm_password')
        
        # Validate current password
        if not request.user.check_password(current_password):
            messages.error(request, 'Current password is incorrect.')
        elif new_password != confirm_password:
            messages.error(request, 'New passwords do not match.')
        elif len(new_password) < 8:
            messages.error(request, 'Password must be at least 8 characters long.')
        else:
            # Change password
            request.user.set_password(new_password)
            request.user.save()
            
            # Update session to prevent logout
            from django.contrib.auth import update_session_auth_hash
            update_session_auth_hash(request, request.user)
            
            messages.success(request, 'Password changed successfully!')
            return redirect('user_dashboard')
    
    return render(request, 'change_password.html')
