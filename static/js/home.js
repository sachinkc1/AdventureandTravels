// Home Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    loadFeaturedPackages();
    setupSearchDebounce();
});

// Load featured packages
async function loadFeaturedPackages() {
    try {
        const response = await fetch('/api/packages/featured');
        const packages = await response.json();
        
        const container = document.getElementById('featured-packages');
        if (!container) return;
        
        container.innerHTML = '';
        
        packages.forEach(package => {
            const card = createPackageCard(package);
            container.appendChild(card);
        });
        
        // Add animation to cards
        const cards = container.querySelectorAll('.package-card');
        cards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('fade-in');
        });
        
    } catch (error) {
        console.error('Error loading featured packages:', error);
        AdventureTravel.showToast('Failed to load featured packages', 'error');
    }
}

// Create package card element
function createPackageCard(package) {
    const card = document.createElement('div');
    card.className = 'package-card';
    
    const typeClass = getTypeClass(package.type);
    const typeText = getTypeText(package.type);
    
    card.innerHTML = `
        <img src="${package.thumbnailImage || '/static/images/default-package.jpg'}" 
             alt="${package.placeName}" 
             onerror="this.src='/static/images/default-package.jpg'">
        <div class="package-card-content">
            <span class="package-type ${typeClass}">${typeText}</span>
            <h3 class="package-title">${package.placeName}</h3>
            <p class="package-location">
                <i class="fas fa-map-marker-alt mr-2 text-gray-400"></i>
                ${package.hotelInfo?.location || 'Location not specified'}
            </p>
            <p class="package-duration">
                <i class="fas fa-clock mr-2 text-gray-400"></i>
                ${package.duration} Days
            </p>
            <div class="flex items-center justify-between">
                <div class="package-price">${AdventureTravel.formatPrice(package.price)}</div>
                <a href="/package/${package.id}" class="btn-primary">
                    View Details
                </a>
            </div>
        </div>
    `;
    
    return card;
}

// Get CSS class for package type
function getTypeClass(type) {
    const typeClasses = {
        'solo': 'solo',
        'group': 'group',
        'mixed': 'mixed'
    };
    return typeClasses[type] || 'mixed';
}

// Get display text for package type
function getTypeText(type) {
    const typeTexts = {
        'solo': 'Solo',
        'group': 'Group',
        'mixed': 'Mixed'
    };
    return typeTexts[type] || 'Mixed';
}

// Set up search with debounce
function setupSearchDebounce() {
    const searchInput = document.getElementById('search-destination');
    if (searchInput) {
        const debouncedSearch = AdventureTravel.debounce(performSearch, 500);
        searchInput.addEventListener('input', debouncedSearch);
    }
}

// Enhanced search function
function performSearch() {
    const destination = document.getElementById('search-destination')?.value || '';
    const type = document.getElementById('search-type')?.value || '';
    const duration = document.getElementById('search-duration')?.value || '';
    
    // If no search criteria, show all featured packages
    if (!destination && !type && !duration) {
        loadFeaturedPackages();
        return;
    }
    
    // Build search URL
    const params = new URLSearchParams();
    if (destination) params.append('destination', destination);
    if (type) params.append('type', type);
    if (duration) params.append('duration', duration);
    
    // Search packages
    searchPackages(params);
}

// Search packages function
async function searchPackages(params) {
    try {
        const response = await fetch(`/api/packages/search?${params.toString()}`);
        const packages = await response.json();
        
        const container = document.getElementById('featured-packages');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (packages.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fas fa-search text-4xl text-gray-400 mb-4"></i>
                    <h3 class="text-xl font-semibold text-gray-600 mb-2">No packages found</h3>
                    <p class="text-gray-500">Try adjusting your search criteria</p>
                </div>
            `;
            return;
        }
        
        packages.forEach(package => {
            const card = createPackageCard(package);
            container.appendChild(card);
        });
        
    } catch (error) {
        console.error('Error searching packages:', error);
        AdventureTravel.showToast('Failed to search packages', 'error');
    }
}

// Smooth scroll to sections
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Initialize hero section animations
function initHeroAnimations() {
    const heroTitle = document.querySelector('.hero-title');
    const heroSubtitle = document.querySelector('.hero-subtitle');
    const searchSection = document.querySelector('.hero-search');
    
    if (heroTitle) {
        heroTitle.style.opacity = '0';
        heroTitle.style.transform = 'translateY(30px)';
        setTimeout(() => {
            heroTitle.style.transition = 'all 0.8s ease-out';
            heroTitle.style.opacity = '1';
            heroTitle.style.transform = 'translateY(0)';
        }, 100);
    }
    
    if (heroSubtitle) {
        heroSubtitle.style.opacity = '0';
        heroSubtitle.style.transform = 'translateY(30px)';
        setTimeout(() => {
            heroSubtitle.style.transition = 'all 0.8s ease-out';
            heroSubtitle.style.opacity = '1';
            heroSubtitle.style.transform = 'translateY(0)';
        }, 300);
    }
    
    if (searchSection) {
        searchSection.style.opacity = '0';
        searchSection.style.transform = 'translateY(30px)';
        setTimeout(() => {
            searchSection.style.transition = 'all 0.8s ease-out';
            searchSection.style.opacity = '1';
            searchSection.style.transform = 'translateY(0)';
        }, 500);
    }
}

// Initialize animations when page loads
window.addEventListener('load', function() {
    initHeroAnimations();
});

// Add scroll animations for sections
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('slide-up');
            }
        });
    }, observerOptions);
    
    // Observe sections for animation
    const sections = document.querySelectorAll('section');
    sections.forEach(section => {
        observer.observe(section);
    });
}

// Initialize scroll animations
document.addEventListener('DOMContentLoaded', function() {
    initScrollAnimations();
});

// Handle package card hover effects
function setupPackageCardHover() {
    const cards = document.querySelectorAll('.package-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Setup package card hover effects
document.addEventListener('DOMContentLoaded', function() {
    setupPackageCardHover();
});

// Export functions for global use
window.HomePage = {
    loadFeaturedPackages,
    performSearch,
    scrollToSection,
    initHeroAnimations
}; 