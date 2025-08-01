// Login Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    setupLoginForm();
    setupPasswordToggle();
});

// Setup login form
function setupLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;
    
    form.addEventListener('submit', handleLogin);
    
    // Real-time validation
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmail);
        emailInput.addEventListener('input', clearError.bind(null, 'email'));
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('blur', validatePassword);
        passwordInput.addEventListener('input', clearError.bind(null, 'password'));
    }
}

// Setup password toggle
function setupPasswordToggle() {
    const toggleBtn = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');
    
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
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    // Clear previous errors
    clearAllErrors();
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Get form data
    const formData = new FormData(e.target);
    const loginData = {
        email: formData.get('email'),
        password: formData.get('password'),
        remember: formData.get('remember-me') === 'on'
    };
    
    // Show loading state
    setLoadingState(true);
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(loginData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store auth token
            localStorage.setItem('authToken', data.token);
            
            // Show success message
            AdventureTravel.showToast('Login successful!', 'success');
            
            // Redirect to dashboard or intended page
            const redirectUrl = new URLSearchParams(window.location.search).get('next') || '/dashboard';
            setTimeout(() => {
                window.location.href = redirectUrl;
            }, 1000);
            
        } else {
            // Show error message
            if (data.errors) {
                Object.keys(data.errors).forEach(field => {
                    showError(field, data.errors[field]);
                });
            } else {
                AdventureTravel.showToast(data.message || 'Login failed', 'error');
            }
        }
        
    } catch (error) {
        console.error('Login error:', error);
        AdventureTravel.showToast('An error occurred. Please try again.', 'error');
    } finally {
        setLoadingState(false);
    }
}

// Validate form
function validateForm() {
    let isValid = true;
    
    // Validate email/phone
    if (!validateEmail()) {
        isValid = false;
    }
    
    // Validate password
    if (!validatePassword()) {
        isValid = false;
    }
    
    return isValid;
}

// Validate email/phone field
function validateEmail() {
    const emailInput = document.getElementById('email');
    const email = emailInput?.value.trim();
    
    if (!email) {
        showError('email', 'Email or phone number is required');
        return false;
    }
    
    // Check if it's an email or phone number
    const isEmail = AdventureTravel.isValidEmail(email);
    const isPhone = AdventureTravel.isValidPhone(email);
    
    if (!isEmail && !isPhone) {
        showError('email', 'Please enter a valid email address or phone number');
        return false;
    }
    
    return true;
}

// Validate password field
function validatePassword() {
    const passwordInput = document.getElementById('password');
    const password = passwordInput?.value;
    
    if (!password) {
        showError('password', 'Password is required');
        return false;
    }
    
    if (password.length < 6) {
        showError('password', 'Password must be at least 6 characters long');
        return false;
    }
    
    return true;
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
    const submitBtn = document.getElementById('login-btn');
    const btnText = document.getElementById('login-btn-text');
    const btnSpinner = document.getElementById('login-btn-spinner');
    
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

// Social login handlers
function handleGoogleLogin() {
    // Implement Google OAuth login
    console.log('Google login clicked');
    AdventureTravel.showToast('Google login coming soon!', 'info');
}

function handleFacebookLogin() {
    // Implement Facebook OAuth login
    console.log('Facebook login clicked');
    AdventureTravel.showToast('Facebook login coming soon!', 'info');
}

// Add social login event listeners
document.addEventListener('DOMContentLoaded', function() {
    const googleBtn = document.querySelector('button[class*="fab fa-google"]');
    const facebookBtn = document.querySelector('button[class*="fab fa-facebook"]');
    
    if (googleBtn) {
        googleBtn.addEventListener('click', handleGoogleLogin);
    }
    
    if (facebookBtn) {
        facebookBtn.addEventListener('click', handleFacebookLogin);
    }
});

// Auto-fill email if available
document.addEventListener('DOMContentLoaded', function() {
    const emailInput = document.getElementById('email');
    const savedEmail = localStorage.getItem('savedEmail');
    
    if (emailInput && savedEmail) {
        emailInput.value = savedEmail;
    }
});

// Save email for next time
function saveEmail(email) {
    if (email) {
        localStorage.setItem('savedEmail', email);
    }
}

// Export functions for global use
window.LoginPage = {
    handleLogin,
    validateForm,
    showError,
    clearError
}; 