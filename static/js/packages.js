// Packages Page JavaScript

// Global variables
let currentPage = 1;
let totalPages = 1;
let currentView = 'grid';
let packages = [];
let filteredPackages = [];

document.addEventListener('DOMContentLoaded', function() {
    initializePackagesPage();
    setupEventListeners();
    loadPackages();
});

// Initialize packages page
function initializePackagesPage() {
    console.log('Packages page initialized');
    
    // Set initial filters from URL parameters
    setFiltersFromURL();
    
    // Set initial view
    setView('grid');
}

// Set up event listeners
function setupEventListeners() {
    // Search and filter inputs
    const searchInputs = document.querySelectorAll('#search-destination, #search-type, #search-duration, #search-price');
    searchInputs.forEach(input => {
        input.addEventListener('change', debouncedSearch);
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    });
    
    // Advanced filters
    const advancedFilters = document.querySelectorAll('#filter-rating, #sort-by, #filter-availability');
    advancedFilters.forEach(filter => {
        filter.addEventListener('change', debouncedSearch);
    });
    
    // Search button
    const searchBtn = document.getElementById('search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    // Toggle advanced filters
    const toggleFiltersBtn = document.getElementById('toggle-filters');
    const advancedFiltersDiv = document.getElementById('advanced-filters');
    if (toggleFiltersBtn && advancedFiltersDiv) {
        toggleFiltersBtn.addEventListener('click', function() {
            const isHidden = advancedFiltersDiv.classList.contains('hidden');
            advancedFiltersDiv.classList.toggle('hidden');
            toggleFiltersBtn.innerHTML = isHidden ? 
                '<i class="fas fa-filter mr-2"></i>Hide Filters' : 
                '<i class="fas fa-filter mr-2"></i>Show Filters';
        });
    }
    
    // Clear filters
    const clearFiltersBtn = document.getElementById('clear-filters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
    
    // View toggle buttons
    const viewGridBtn = document.getElementById('view-grid');
    const viewListBtn = document.getElementById('view-list');
    
    if (viewGridBtn) {
        viewGridBtn.addEventListener('click', function() {
            setView('grid');
        });
    }
    
    if (viewListBtn) {
        viewListBtn.addEventListener('click', function() {
            setView('list');
        });
    }
    
    // Pagination
    const prevPageBtn = document.getElementById('prev-page');
    const nextPageBtn = document.getElementById('next-page');
    
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', function() {
            if (currentPage > 1) {
                goToPage(currentPage - 1);
            }
        });
    }
    
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', function() {
            if (currentPage < totalPages) {
                goToPage(currentPage + 1);
            }
        });
    }
}

// Set filters from URL parameters
function setFiltersFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    
    const destination = urlParams.get('destination');
    const type = urlParams.get('type');
    const duration = urlParams.get('duration');
    const price = urlParams.get('price');
    
    if (destination) {
        document.getElementById('search-destination').value = destination;
    }
    if (type) {
        document.getElementById('search-type').value = type;
    }
    if (duration) {
        document.getElementById('search-duration').value = duration;
    }
    if (price) {
        document.getElementById('search-price').value = price;
    }
}

// Debounced search function
const debouncedSearch = debounce(function() {
    performSearch();
}, 500);

// Perform search
async function performSearch() {
    currentPage = 1;
    await loadPackages();
    updateURL();
}

// Load packages from API
async function loadPackages() {
    try {
        showLoadingState();
        
        const params = buildSearchParams();
        const response = await fetch(`/api/packages?${params.toString()}`);
        
        if (!response.ok) {
            throw new Error('Failed to load packages');
        }
        
        const data = await response.json();
        packages = data.packages || [];
        totalPages = data.total_pages || 1;
        
        displayPackages();
        updatePagination();
        updateResultsCount();
        
    } catch (error) {
        console.error('Error loading packages:', error);
        AdventureTravel.showToast('Failed to load packages', 'error');
        showNoResults();
    } finally {
        hideLoadingState();
    }
}

// Build search parameters
function buildSearchParams() {
    const params = new URLSearchParams();
    
    // Basic filters
    const destination = document.getElementById('search-destination')?.value;
    const type = document.getElementById('search-type')?.value;
    const duration = document.getElementById('search-duration')?.value;
    const price = document.getElementById('search-price')?.value;
    
    if (destination) params.append('destination', destination);
    if (type) params.append('type', type);
    if (duration) params.append('duration', duration);
    if (price) params.append('price', price);
    
    // Advanced filters
    const rating = document.getElementById('filter-rating')?.value;
    const sortBy = document.getElementById('sort-by')?.value;
    const availability = document.getElementById('filter-availability')?.value;
    
    if (rating) params.append('rating', rating);
    if (sortBy) params.append('sort_by', sortBy);
    if (availability) params.append('availability', availability);
    
    // Pagination
    params.append('page', currentPage);
    params.append('per_page', 12);
    
    return params;
}

// Display packages
function displayPackages() {
    const container = document.getElementById('packages-container');
    const gridView = document.getElementById('packages-grid');
    const listView = document.getElementById('packages-list');
    const noResults = document.getElementById('no-results');
    
    if (!container || !gridView || !listView || !noResults) return;
    
    if (packages.length === 0) {
        container.classList.add('hidden');
        noResults.classList.remove('hidden');
        return;
    }
    
    container.classList.remove('hidden');
    noResults.classList.add('hidden');
    
    if (currentView === 'grid') {
        displayGridView(gridView);
        listView.classList.add('hidden');
        gridView.classList.remove('hidden');
    } else {
        displayListView(listView);
        gridView.classList.add('hidden');
        listView.classList.remove('hidden');
    }
}

// Display grid view
function displayGridView(container) {
    container.innerHTML = '';
    
    packages.forEach(package => {
        const card = createPackageCard(package);
        container.appendChild(card);
    });
}

// Display list view
function displayListView(container) {
    container.innerHTML = '';
    
    packages.forEach(package => {
        const listItem = createPackageListItem(package);
        container.appendChild(listItem);
    });
}

// Create package card for grid view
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

// Create package list item
function createPackageListItem(package) {
    const listItem = document.createElement('div');
    listItem.className = 'bg-white rounded-lg shadow-md p-6 flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6';
    
    const typeClass = getTypeClass(package.type);
    const typeText = getTypeText(package.type);
    
    listItem.innerHTML = `
        <img src="${package.thumbnailImage || '/static/images/default-package.jpg'}" 
             alt="${package.placeName}" 
             class="w-full md:w-48 h-32 object-cover rounded-lg"
             onerror="this.src='/static/images/default-package.jpg'">
        <div class="flex-1">
            <div class="flex items-start justify-between">
                <div>
                    <span class="package-type ${typeClass}">${typeText}</span>
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${package.placeName}</h3>
                    <p class="text-gray-600 mb-2">
                        <i class="fas fa-map-marker-alt mr-2"></i>
                        ${package.hotelInfo?.location || 'Location not specified'}
                    </p>
                    <p class="text-gray-600 mb-2">
                        <i class="fas fa-clock mr-2"></i>
                        ${package.duration} Days
                    </p>
                    <p class="text-gray-600">
                        <i class="fas fa-hotel mr-2"></i>
                        ${package.hotelInfo?.name || 'Hotel not specified'}
                    </p>
                </div>
                <div class="text-right">
                    <div class="text-2xl font-bold text-blue-600 mb-2">${AdventureTravel.formatPrice(package.price)}</div>
                    <a href="/package/${package.id}" class="btn-primary">
                        View Details
                    </a>
                </div>
            </div>
        </div>
    `;
    
    return listItem;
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

// Set view (grid or list)
function setView(view) {
    currentView = view;
    
    const viewGridBtn = document.getElementById('view-grid');
    const viewListBtn = document.getElementById('view-list');
    
    if (view === 'grid') {
        viewGridBtn?.classList.add('active');
        viewListBtn?.classList.remove('active');
    } else {
        viewGridBtn?.classList.remove('active');
        viewListBtn?.classList.add('active');
    }
    
    displayPackages();
}

// Update pagination
function updatePagination() {
    const pagination = document.getElementById('pagination');
    const paginationText = document.getElementById('pagination-text');
    const pageNumbers = document.getElementById('page-numbers');
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (!pagination || !paginationText || !pageNumbers || !prevBtn || !nextBtn) return;
    
    if (totalPages <= 1) {
        pagination.classList.add('hidden');
        return;
    }
    
    pagination.classList.remove('hidden');
    
    // Update pagination text
    const start = (currentPage - 1) * 12 + 1;
    const end = Math.min(currentPage * 12, packages.length);
    paginationText.textContent = `Showing ${start}-${end} of ${packages.length} results`;
    
    // Update page numbers
    pageNumbers.innerHTML = '';
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.className = `pagination-btn ${i === currentPage ? 'active' : ''}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener('click', () => goToPage(i));
        pageNumbers.appendChild(pageBtn);
    }
    
    // Update prev/next buttons
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
}

// Go to specific page
function goToPage(page) {
    currentPage = page;
    loadPackages();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Update results count
function updateResultsCount() {
    const resultsCount = document.getElementById('results-count');
    if (resultsCount) {
        resultsCount.textContent = `${packages.length} packages found`;
    }
}

// Show loading state
function showLoadingState() {
    const loadingState = document.getElementById('loading-state');
    const packagesContainer = document.getElementById('packages-container');
    const noResults = document.getElementById('no-results');
    
    if (loadingState) loadingState.classList.remove('hidden');
    if (packagesContainer) packagesContainer.classList.add('hidden');
    if (noResults) noResults.classList.add('hidden');
}

// Hide loading state
function hideLoadingState() {
    const loadingState = document.getElementById('loading-state');
    if (loadingState) loadingState.classList.add('hidden');
}

// Show no results
function showNoResults() {
    const packagesContainer = document.getElementById('packages-container');
    const noResults = document.getElementById('no-results');
    
    if (packagesContainer) packagesContainer.classList.add('hidden');
    if (noResults) noResults.classList.remove('hidden');
}

// Clear all filters
function clearAllFilters() {
    const inputs = document.querySelectorAll('#search-destination, #search-type, #search-duration, #search-price, #filter-rating, #sort-by, #filter-availability');
    inputs.forEach(input => {
        input.value = '';
    });
    
    performSearch();
}

// Update URL with current filters
function updateURL() {
    const params = buildSearchParams();
    const newURL = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState({}, '', newURL);
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for global use
window.PackagesPage = {
    performSearch,
    setView,
    clearAllFilters,
    goToPage
}; 