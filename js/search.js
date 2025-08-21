// Search Functionality
export default function searchFunc(products) {
    if (!products || !Array.isArray(products)) {
        console.error('Invalid products data provided to search function');
        return;
    }
    
    const searchBtn = document.getElementById('searchBtn');
    const searchModal = document.getElementById('searchModal');
    const searchModalClose = document.getElementById('searchModalClose');
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    let searchTimeout;
    let searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    
    // Initialize search functionality
    initializeSearch();
    
    function initializeSearch() {
        addSearchEventListeners();
        initializeSearchHistory();
        generateSearchSuggestions();
        console.log('🔍 Search functionality initialized');
    }
    
    function addSearchEventListeners() {
        // Open search modal
        if (searchBtn) {
            searchBtn.addEventListener('click', openSearchModal);
        }
        
        // Close search modal
        if (searchModalClose) {
            searchModalClose.addEventListener('click', closeSearchModal);
        }
        
        // Close on overlay click
        if (searchModal) {
            searchModal.addEventListener('click', function(e) {
                if (e.target === searchModal) {
                    closeSearchModal();
                }
            });
        }
        
        // Close on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && searchModal && searchModal.classList.contains('active')) {
                closeSearchModal();
            }
        });
        
        // Search input functionality
        if (searchInput) {
            searchInput.addEventListener('input', function(e) {
                const query = e.target.value.trim();
                
                // Clear previous timeout
                clearTimeout(searchTimeout);
                
                if (query.length === 0) {
                    showSearchSuggestions();
                    return;
                }
                
                // Debounce search
                searchTimeout = setTimeout(() => {
                    performSearch(query);
                }, 300);
            });
            
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const query = this.value.trim();
                    if (query) {
                        addToSearchHistory(query);
                        performSearch(query);
                    }
                }
            });
        }
        
        // Search form submission
        const searchForm = document.querySelector('.search-form');
        if (searchForm) {
            searchForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const query = searchInput.value.trim();
                if (query) {
                    addToSearchHistory(query);
                    performSearch(query);
                }
            });
        }
    }
    
    function openSearchModal() {
        if (searchModal) {
            searchModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            if (searchInput) {
                setTimeout(() => searchInput.focus(), 100);
            }
            
            showSearchSuggestions();
        }
    }
    
    function closeSearchModal() {
        if (searchModal) {
            searchModal.classList.remove('active');
            document.body.style.overflow = '';
            
            if (searchInput) {
                searchInput.value = '';
            }
            
            if (searchResults) {
                searchResults.innerHTML = '';
            }
        }
    }
    
    function performSearch(query) {
        if (!query || query.length < 2) {
            showSearchSuggestions();
            return;
        }
        
        // Show loading state
        showSearchLoading();
        
        // Simulate search delay
        setTimeout(() => {
            const results = searchProducts(query);
            displaySearchResults(results, query);
        }, 200);
    }
    
    function searchProducts(query) {
        const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);
        
        return products.filter(product => {
            const searchableContent = [
                product.name,
                product.category,
                product.description || '',
                product.tags ? product.tags.join(' ') : ''
            ].join(' ').toLowerCase();
            
            return searchTerms.some(term => searchableContent.includes(term));
        }).sort((a, b) => {
            // Sort by relevance (name matches first, then category, then description)
            const aNameMatch = a.name.toLowerCase().includes(query.toLowerCase()) ? 3 : 0;
            const aCategoryMatch = a.category.toLowerCase().includes(query.toLowerCase()) ? 2 : 0;
            const aDescriptionMatch = (a.description || '').toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
            
            const bNameMatch = b.name.toLowerCase().includes(query.toLowerCase()) ? 3 : 0;
            const bCategoryMatch = b.category.toLowerCase().includes(query.toLowerCase()) ? 2 : 0;
            const bDescriptionMatch = (b.description || '').toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
            
            const aScore = aNameMatch + aCategoryMatch + aDescriptionMatch;
            const bScore = bNameMatch + bCategoryMatch + bDescriptionMatch;
            
            return bScore - aScore;
        });
    }
    
    function displaySearchResults(results, query) {
        if (!searchResults) return;
        
        if (results.length === 0) {
            showNoResults(query);
            return;
        }
        
        const resultsHTML = `
            <div class="search-results-header">
                <div class="search-results-count">${results.length} result${results.length !== 1 ? 's' : ''} found</div>
                <button class="search-results-clear" onclick="clearSearchResults()">Clear</button>
            </div>
            <div class="search-results-list">
                ${results.slice(0, 10).map(product => createSearchResultHTML(product, query)).join('')}
            </div>
            ${results.length > 10 ? '<div class="search-results-more">Showing first 10 results</div>' : ''}
        `;
        
        searchResults.innerHTML = resultsHTML;
        
        // Add event listeners to search results
        addSearchResultsEventListeners();
    }
    
    function createSearchResultHTML(product, query) {
        return `
            <a href="product.html?id=${product.id}" class="search-result-item" data-product-id="${product.id}">
                <div class="search-result-image">
                    <img src="${product.images[0]}" alt="${product.name}" loading="lazy">
                </div>
                <div class="search-result-content">
                    <div class="search-result-category">${product.category}</div>
                    <div class="search-result-title">${highlightSearchTerms(product.name, query)}</div>
                    <div class="search-result-price">$${product.price.toFixed(2)}</div>
                </div>
            </a>
        `;
    }
    
    function highlightSearchTerms(text, query) {
        if (!query) return text;
        
        const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);
        let highlightedText = text;
        
        searchTerms.forEach(term => {
            const regex = new RegExp(`(${term})`, 'gi');
            highlightedText = highlightedText.replace(regex, '<span class="search-highlight">$1</span>');
        });
        
        return highlightedText;
    }
    
    function showNoResults(query) {
        if (!searchResults) return;
        
        searchResults.innerHTML = `
            <div class="search-empty">
                <div class="search-empty-icon">
                    <i class="bi bi-search"></i>
                </div>
                <h4 class="search-empty-title">No results found</h4>
                <p class="search-empty-text">Sorry, we couldn't find any products matching "${query}". Try different keywords or browse our categories.</p>
                <div class="search-suggestions">
                    <h5 class="search-suggestions-title">Popular searches:</h5>
                    <div class="search-suggestions-list">
                        <a href="#" class="search-suggestion" onclick="searchFromSuggestion('pottery')">pottery</a>
                        <a href="#" class="search-suggestion" onclick="searchFromSuggestion('jewelry')">jewelry</a>
                        <a href="#" class="search-suggestion" onclick="searchFromSuggestion('textiles')">textiles</a>
                        <a href="#" class="search-suggestion" onclick="searchFromSuggestion('wood crafts')">wood crafts</a>
                    </div>
                </div>
            </div>
        `;
    }
    
    function showSearchLoading() {
        if (!searchResults) return;
        
        searchResults.innerHTML = `
            <div class="search-loading">
                <div class="search-loading-spinner"></div>
                <p>Searching products...</p>
            </div>
        `;
    }
    
    function showSearchSuggestions() {
        if (!searchResults) return;
        
        const recentSearches = searchHistory.slice(0, 5);
        const popularSearches = ['pottery', 'jewelry', 'textiles', 'wood crafts', 'art', 'leather goods'];
        const categories = [...new Set(products.map(p => p.category))];
        
        searchResults.innerHTML = `
            ${recentSearches.length > 0 ? `
                <div class="search-history">
                    <div class="search-history-title">
                        Recent searches
                        <button class="search-history-clear" onclick="clearSearchHistory()">Clear</button>
                    </div>
                    <div class="search-history-list">
                        ${recentSearches.map(term => `
                            <div class="search-history-item" onclick="searchFromHistory('${term}')">
                                <i class="bi bi-clock-history"></i>
                                ${term}
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
            
            <div class="search-suggestions">
                <div class="search-suggestions-title">Categories</div>
                <div class="search-suggestions-list">
                    ${categories.map(category => `
                        <a href="#" class="search-suggestion" onclick="searchFromSuggestion('${category}')">${category}</a>
                    `).join('')}
                </div>
            </div>
            
            <div class="search-suggestions">
                <div class="search-suggestions-title">Popular searches</div>
                <div class="search-suggestions-list">
                    ${popularSearches.map(term => `
                        <a href="#" class="search-suggestion" onclick="searchFromSuggestion('${term}')">${term}</a>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    function addSearchResultsEventListeners() {
        const searchResultItems = document.querySelectorAll('.search-result-item');
        
        searchResultItems.forEach(item => {
            item.addEventListener('click', function(e) {
                const productId = this.dataset.productId;
                addToSearchHistory(searchInput.value);
                
                // Track search result click
                console.log('Search result clicked:', productId);
            });
        });
    }
    
    function addToSearchHistory(query) {
        if (!query || query.length < 2) return;
        
        // Remove if already exists
        searchHistory = searchHistory.filter(item => item !== query);
        
        // Add to beginning
        searchHistory.unshift(query);
        
        // Keep only last 10 searches
        searchHistory = searchHistory.slice(0, 10);
        
        // Save to localStorage
        localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
    }
    
    function initializeSearchHistory() {
        // Load search history from localStorage
        const saved = localStorage.getItem('searchHistory');
        if (saved) {
            try {
                searchHistory = JSON.parse(saved);
            } catch (e) {
                searchHistory = [];
            }
        }
    }
    
    function generateSearchSuggestions() {
        // Pre-populate search suggestions based on product data
        const categories = [...new Set(products.map(p => p.category))];
        const brands = [...new Set(products.map(p => p.brand).filter(Boolean))];
        const tags = [...new Set(products.flatMap(p => p.tags || []))];
        
        // Store for use in suggestions
        window.searchSuggestions = {
            categories,
            brands,
            tags
        };
    }
    
    // Global functions for search interface
    window.searchFromSuggestion = function(term) {
        if (searchInput) {
            searchInput.value = term;
            addToSearchHistory(term);
            performSearch(term);
        }
    };
    
    window.searchFromHistory = function(term) {
        if (searchInput) {
            searchInput.value = term;
            performSearch(term);
        }
    };
    
    window.clearSearchResults = function() {
        if (searchInput) {
            searchInput.value = '';
        }
        showSearchSuggestions();
    };
    
    window.clearSearchHistory = function() {
        searchHistory = [];
        localStorage.removeItem('searchHistory');
        showSearchSuggestions();
    };
    
    // Auto-complete functionality
    function setupAutoComplete() {
        if (!searchInput) return;
        
        const autoCompleteList = document.createElement('div');
        autoCompleteList.className = 'search-autocomplete';
        searchInput.parentNode.appendChild(autoCompleteList);
        
        searchInput.addEventListener('input', function(e) {
            const query = e.target.value.trim().toLowerCase();
            
            if (query.length < 2) {
                autoCompleteList.innerHTML = '';
                autoCompleteList.style.display = 'none';
                return;
            }
            
            const suggestions = generateAutoCompleteSuggestions(query);
            
            if (suggestions.length > 0) {
                autoCompleteList.innerHTML = suggestions.map(suggestion => `
                    <div class="autocomplete-item" onclick="selectAutoComplete('${suggestion}')">
                        ${highlightSearchTerms(suggestion, query)}
                    </div>
                `).join('');
                autoCompleteList.style.display = 'block';
            } else {
                autoCompleteList.style.display = 'none';
            }
        });
        
        // Hide autocomplete when clicking outside
        document.addEventListener('click', function(e) {
            if (!searchInput.contains(e.target) && !autoCompleteList.contains(e.target)) {
                autoCompleteList.style.display = 'none';
            }
        });
    }
    
    function generateAutoCompleteSuggestions(query) {
        const suggestions = new Set();
        
        // Add product names that match
        products.forEach(product => {
            if (product.name.toLowerCase().includes(query)) {
                suggestions.add(product.name);
            }
        });
        
        // Add categories that match
        const categories = [...new Set(products.map(p => p.category))];
        categories.forEach(category => {
            if (category.toLowerCase().includes(query)) {
                suggestions.add(category);
            }
        });
        
        return Array.from(suggestions).slice(0, 8);
    }
    
    window.selectAutoComplete = function(suggestion) {
        if (searchInput) {
            searchInput.value = suggestion;
            addToSearchHistory(suggestion);
            performSearch(suggestion);
            
            const autoCompleteList = document.querySelector('.search-autocomplete');
            if (autoCompleteList) {
                autoCompleteList.style.display = 'none';
            }
        }
    };
    
    // Initialize autocomplete
    setTimeout(setupAutoComplete, 100);
    
    // Search filters
    function initializeSearchFilters() {
        const categories = [...new Set(products.map(p => p.category))];
        const priceRanges = [
            { label: 'Under $25', min: 0, max: 25 },
            { label: '$25 - $50', min: 25, max: 50 },
            { label: '$50 - $100', min: 50, max: 100 },
            { label: 'Over $100', min: 100, max: Infinity }
        ];
        
        // Store filters globally
        window.searchFilters = {
            categories,
            priceRanges,
            activeFilters: {
                categories: [],
                priceRange: null,
                inStock: null
            }
        };
    }
    
    initializeSearchFilters();
    
    // Return public API
    return {
        openSearchModal,
        closeSearchModal,
        performSearch,
        addToSearchHistory,
        clearSearchHistory: () => {
            searchHistory = [];
            localStorage.removeItem('searchHistory');
        },
        getSearchHistory: () => [...searchHistory]
    };
}

