// Register Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    setupRegisterForm();
    setupPasswordToggles();
    setupPasswordStrength();
    setupPhotoUpload();
});

// Setup register form
function setupRegisterForm() {
    const form = document.getElementById('register-form');
    if (!form) return;
    
    form.addEventListener('submit', handleRegister);
    
    // Real-time validation
    const inputs = ['fullName', 'email', 'phone', 'password', 'confirmPassword'];
    inputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('blur', () => validateField(inputId));
            input.addEventListener('input', () => clearError(inputId));
        }
    });
}

// Setup password toggles
function setupPasswordToggles() {
    const toggles = [
        { btn: 'toggle-password', input: 'password' },
        { btn: 'toggle-confirm-password', input: 'confirmPassword' }
    ];
    
    toggles.forEach(({ btn, input }) => {
        const toggleBtn = document.getElementById(btn);
        const passwordInput = document.getElementById(input);
        
        if (toggleBtn && passwordInput) {
            toggleBtn.addEventListener('click', function() {
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
                
                const icon = toggleBtn.querySelector('i');
                if (icon) {
                    icon.className = type === 'password' ? 'fas fa-eye text-gray-400' : 'fas fa-eye-slash text-gray-400';
                }
            });
        }
    });
}

// Setup password strength indicator
function setupPasswordStrength() {
    const passwordInput = document.getElementById('password');
    if (!passwordInput) return;
    
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        if (password.length > 0) {
            showPasswordStrength(password);
        } else {
            hidePasswordStrength();
        }
    });
}

// Setup photo upload
function setupPhotoUpload() {
    const uploadBtn = document.getElementById('upload-btn');
    const fileInput = document.getElementById('profilePhoto');
    const preview = document.getElementById('photo-preview');
    const previewImage = document.getElementById('preview-image');
    
    if (uploadBtn && fileInput && preview && previewImage) {
        uploadBtn.addEventListener('click', () => fileInput.click());
        
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                if (validateImageFile(file)) {
                    displayImagePreview(file, preview, previewImage);
                } else {
                    clearImagePreview(fileInput, preview);
                    showError('photo', 'Please select a valid image file (JPG, PNG, GIF) under 5MB');
                }
            }
        });
    }
}

// Handle register form submission
async function handleRegister(e) {
    e.preventDefault();
    
    console.log('JavaScript registration handler called');
    
    // Clear previous errors
    clearAllErrors();
    
    // Validate form
    if (!validateForm()) {
        console.log('Form validation failed');
        return;
    }
    
    console.log('Form validation passed');
    
    // Get form data
    const formData = new FormData(e.target);
    
    // Add profile photo if selected
    const photoInput = document.getElementById('profilePhoto');
    if (photoInput.files[0]) {
        formData.append('profilePhoto', photoInput.files[0]);
    }
    
    // Show loading state
    setLoadingState(true);
    
    try {
        const response = await fetch('/api/register/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCSRFToken()
            },
            body: formData
        });
        
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        
        const data = await response.json();
        
        if (response.ok) {
            // Show success message
            if (typeof AdventureTravel !== 'undefined' && AdventureTravel.showToast) {
                AdventureTravel.showToast('Registration successful! You can now log in with your credentials.', 'success');
            } else {
                alert('Registration successful! You can now log in with your credentials.');
            }
            
            // Redirect to login page
            setTimeout(() => {
                window.location.href = '/login/';
            }, 2000);
            
        } else {
            // Show error message
            if (data.errors) {
                Object.keys(data.errors).forEach(field => {
                    showError(field, data.errors[field]);
                });
            } else {
                if (typeof AdventureTravel !== 'undefined' && AdventureTravel.showToast) {
                    AdventureTravel.showToast(data.message || 'Registration failed', 'error');
                } else {
                    alert(data.message || 'Registration failed');
                }
            }
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        if (typeof AdventureTravel !== 'undefined' && AdventureTravel.showToast) {
            AdventureTravel.showToast('An error occurred. Please try again.', 'error');
        } else {
            alert('An error occurred. Please try again.');
        }
        // Allow form to submit normally as fallback
        e.target.submit();
    } finally {
        setLoadingState(false);
    }
}

// Validate form
function validateForm() {
    let isValid = true;
    const fields = ['fullName', 'email', 'phone', 'password', 'confirmPassword'];
    
    fields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validate terms checkbox
    const termsCheckbox = document.getElementById('terms');
    if (!termsCheckbox?.checked) {
        showError('terms', 'You must agree to the terms and conditions');
        isValid = false;
    }
    
    return isValid;
}

// Validate individual field
function validateField(fieldId) {
    const input = document.getElementById(fieldId);
    const value = input?.value.trim();
    
    switch (fieldId) {
        case 'fullName':
            if (!value) {
                showError(fieldId, 'Full name is required');
                return false;
            }
            if (value.length < 2) {
                showError(fieldId, 'Full name must be at least 2 characters long');
                return false;
            }
            break;
            
        case 'email':
            if (!value) {
                showError(fieldId, 'Email address is required');
                return false;
            }
            if (!isValidEmail(value)) {
                showError(fieldId, 'Please enter a valid email address');
                return false;
            }
            break;
            
        case 'phone':
            if (!value) {
                showError(fieldId, 'Phone number is required');
                return false;
            }
            if (!isValidPhone(value)) {
                showError(fieldId, 'Please enter a valid phone number');
                return false;
            }
            break;
            
        case 'password':
            if (!value) {
                showError(fieldId, 'Password is required');
                return false;
            }
            const passwordValidation = validatePasswordStrength(value);
            if (!passwordValidation.isValid) {
                showError(fieldId, 'Password does not meet requirements');
                return false;
            }
            break;
            
        case 'confirmPassword':
            if (!value) {
                showError(fieldId, 'Please confirm your password');
                return false;
            }
            const password = document.getElementById('password')?.value;
            if (value !== password) {
                showError(fieldId, 'Passwords do not match');
                return false;
            }
            break;
    }
    
    return true;
}

// Show password strength
function showPasswordStrength(password) {
    const strengthDiv = document.getElementById('password-strength');
    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');
    
    if (!strengthDiv || !strengthBar || !strengthText) return;
    
    const validation = validatePasswordStrength(password);
    const requirements = validation.errors;
    
    // Calculate strength percentage
    let strength = 0;
    if (!requirements.length) strength += 20;
    if (!requirements.uppercase) strength += 20;
    if (!requirements.lowercase) strength += 20;
    if (!requirements.numbers) strength += 20;
    if (!requirements.special) strength += 20;
    
    // Update strength bar
    strengthBar.style.width = `${strength}%`;
    
    // Update strength text and color
    let strengthLabel = '';
    let color = '';
    
    if (strength <= 20) {
        strengthLabel = 'Very Weak';
        color = 'bg-red-500';
    } else if (strength <= 40) {
        strengthLabel = 'Weak';
        color = 'bg-orange-500';
    } else if (strength <= 60) {
        strengthLabel = 'Fair';
        color = 'bg-yellow-500';
    } else if (strength <= 80) {
        strengthLabel = 'Good';
        color = 'bg-blue-500';
    } else {
        strengthLabel = 'Strong';
        color = 'bg-green-500';
    }
    
    strengthBar.className = `h-2 rounded-full transition-all duration-300 ${color}`;
    strengthText.textContent = strengthLabel;
    
    // Update requirement indicators
    updateRequirementIndicator('req-length', !requirements.length);
    updateRequirementIndicator('req-uppercase', !requirements.uppercase);
    updateRequirementIndicator('req-lowercase', !requirements.lowercase);
    updateRequirementIndicator('req-number', !requirements.numbers);
    updateRequirementIndicator('req-special', !requirements.special);
    
    strengthDiv.classList.remove('hidden');
}

// Hide password strength
function hidePasswordStrength() {
    const strengthDiv = document.getElementById('password-strength');
    if (strengthDiv) {
        strengthDiv.classList.add('hidden');
    }
}

// Update requirement indicator
function updateRequirementIndicator(reqId, isValid) {
    const reqElement = document.getElementById(reqId);
    if (reqElement) {
        const icon = reqElement.querySelector('i');
        if (icon) {
            icon.className = isValid ? 'fas fa-check text-green-500 mr-2' : 'fas fa-circle mr-2';
        }
    }
}

// Validate image file
function validateImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB
    
    if (!validTypes.includes(file.type)) {
        return false;
    }
    
    if (file.size > maxSize) {
        return false;
    }
    
    return true;
}

// Display image preview
function displayImagePreview(file, preview, previewImage) {
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        preview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

// Clear image preview
function clearImagePreview(fileInput, preview) {
    fileInput.value = '';
    preview.classList.add('hidden');
}

// Show error message
function showError(field, message) {
    const errorElement = document.getElementById(`${field}-error`);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.remove('hidden');
        
        // Add error styling to input
        const input = document.getElementById(field);
        if (input) {
            input.classList.add('border-red-500');
            input.classList.remove('border-gray-300');
        }
    }
}

// Clear error message
function clearError(field) {
    const errorElement = document.getElementById(`${field}-error`);
    if (errorElement) {
        errorElement.classList.add('hidden');
        
        // Remove error styling from input
        const input = document.getElementById(field);
        if (input) {
            input.classList.remove('border-red-500');
            input.classList.add('border-gray-300');
        }
    }
}

// Clear all errors
function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.classList.add('hidden');
    });
    
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.classList.remove('border-red-500');
        input.classList.add('border-gray-300');
    });
}

// Set loading state
function setLoadingState(loading) {
    const submitBtn = document.getElementById('register-btn');
    const btnText = document.getElementById('register-btn-text');
    const btnSpinner = document.getElementById('register-btn-spinner');
    
    if (submitBtn && btnText && btnSpinner) {
        submitBtn.disabled = loading;
        
        if (loading) {
            btnText.classList.add('hidden');
            btnSpinner.classList.remove('hidden');
        } else {
            btnText.classList.remove('hidden');
            btnSpinner.classList.add('hidden');
        }
    }
}

// Get CSRF token
function getCSRFToken() {
    const token = document.querySelector('input[name="csrfmiddlewaretoken"]')?.value;
    return token || '';
}

// Social registration handlers
function handleGoogleRegister() {
    console.log('Google registration clicked');
    AdventureTravel.showToast('Google registration coming soon!', 'info');
}

function handleFacebookRegister() {
    console.log('Facebook registration clicked');
    AdventureTravel.showToast('Facebook registration coming soon!', 'info');
}

// Add social registration event listeners
document.addEventListener('DOMContentLoaded', function() {
    const googleBtn = document.querySelector('button[class*="fab fa-google"]');
    const facebookBtn = document.querySelector('button[class*="fab fa-facebook"]');
    
    if (googleBtn) {
        googleBtn.addEventListener('click', handleGoogleRegister);
    }
    
    if (facebookBtn) {
        facebookBtn.addEventListener('click', handleFacebookRegister);
    }
});

// Validation helper functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\d\s\-\+\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

function validatePasswordStrength(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return {
        isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar,
        errors: {
            length: password.length < minLength,
            uppercase: !hasUpperCase,
            lowercase: !hasLowerCase,
            numbers: !hasNumbers,
            special: !hasSpecialChar
        }
    };
}

// Export functions for global use
window.RegisterPage = {
    handleRegister,
    validateForm,
    showError,
    clearError
}; 