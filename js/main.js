// Main JavaScript Entry Point
import headerFunc from './header.js';
import sliderFunc from './slider.js';
import productFunc from './product.js';
import cartFunc from './cart.js';
import searchFunc from './search.js';
import glideFunc from './glide.js';

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Load product data
        const response = await fetch('js/data.json');
        const data = await response.json();

        // Store products in localStorage for other components
        localStorage.setItem('products', JSON.stringify(data));

        // Initialize all components
        headerFunc();
        sliderFunc();
        productFunc(data);
        cartFunc();
        searchFunc(data);
        glideFunc();

        // Initialize Newsletter Modal
        initNewsletterModal();

        // Initialize Scroll Animations
        initScrollAnimations();

        // Initialize lazy loading
        initLazyLoading();

        // Initialize trending products and category interactions
        initTrendingProducts(data);
        initCategoryInteractions();

        console.log('✅ All components initialized successfully');

    } catch (error) {
        console.error('❌ Error initializing application:', error);
        showErrorMessage('Failed to load application. Please refresh the page.');
    }
});

// Newsletter Modal Function
function initNewsletterModal() {
    const modal = document.getElementById('newsletterModal');
    const closeBtn = document.getElementById('newsletterModalClose');
    const dontShowCheckbox = document.getElementById('dontShowAgain');

    if (!modal) return;

    // Show modal after 3 seconds if not disabled
    const dontShow = localStorage.getItem('newsletter-dont-show');
    if (!dontShow) {
        setTimeout(() => {
            modal.classList.add('active');
        }, 3000);
    }

    // Close modal function
    function closeModal() {
        modal.classList.remove('active');

        // Save preference if checkbox is checked
        if (dontShowCheckbox && dontShowCheckbox.checked) {
            localStorage.setItem('newsletter-dont-show', 'true');
        }
    }

    // Event listeners
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Close on overlay click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Close on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // Newsletter form submission
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    newsletterForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            const email = form.querySelector('input[type="email"]').value;
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {
                showErrorMessage('Please enter a valid email address');
                return;
            }

            // Simulate newsletter subscription
            form.classList.add('loading');

            setTimeout(() => {
                form.classList.remove('loading');
                showSuccessMessage('Thank you for subscribing to our newsletter!');
                form.reset();

                if (modal.classList.contains('active')) {
                    closeModal();
                }
            }, 1500);
        });
    });
}

// Scroll Animations
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-on-scroll, .stagger-animation');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => {
        observer.observe(el);
    });
}

// Lazy Loading for Images
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => {
        imageObserver.observe(img);
    });
}

// Utility Functions
function showSuccessMessage(message) {
    showMessage(message, 'success');
}

function showErrorMessage(message) {
    showMessage(message, 'error');
}

function showMessage(message, type) {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.toast-message');
    existingMessages.forEach(msg => msg.remove());

    // Create message element
    const messageEl = document.createElement('div');
    messageEl.className = `toast-message toast-${type}`;
    messageEl.innerHTML = `
        <span>${message}</span>
        <button class="toast-close">&times;</button>
    `;

    // Add styles
    messageEl.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : '#e51414'};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 12px;
        max-width: 400px;
        animation: slideInFromRight 0.3s ease-out;
    `;

    // Add close functionality
    const closeBtn = messageEl.querySelector('.toast-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0;
        margin-left: auto;
    `;

    closeBtn.addEventListener('click', () => {
        messageEl.style.animation = 'slideOutToRight 0.3s ease-out';
        setTimeout(() => messageEl.remove(), 300);
    });

    // Add to page
    document.body.appendChild(messageEl);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageEl.parentNode) {
            messageEl.style.animation = 'slideOutToRight 0.3s ease-out';
            setTimeout(() => messageEl.remove(), 300);
        }
    }, 5000);
}

// Add CSS animations for toast messages
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    @keyframes slideInFromRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes slideOutToRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(toastStyles);

// Global error handler - disabled to prevent spam messages
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    // Commented out to prevent popup spam
    // showErrorMessage('An unexpected error occurred. Please try again.');
});

// Listen for custom message events
window.addEventListener('showMessage', function(e) {
    const { message, type } = e.detail;
    showMessage(message, type);
});

// Service Worker Registration (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Performance monitoring
window.addEventListener('load', function() {
    setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0];
        const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
        console.log(`Page load time: ${loadTime}ms`);

        if (loadTime > 3000) {
            console.warn('Page load time is longer than 3 seconds');
        }
    }, 0);
});

// Trending Products Function
function initTrendingProducts(products) {
    const trendingGrid = document.getElementById('trendingProductsGrid');
    const loadMoreBtn = document.getElementById('loadMoreTrending');

    if (!trendingGrid || !products) {
        console.warn('Trending products elements not found');
        return;
    }

    // Get trending products (filter by rating or random selection)
    const trendingProducts = products
        .filter(p => p.rating >= 4 || p.isHot)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 8);

    let displayedCount = 4; // Initially show 4 products

    function renderTrendingProducts(count) {
        const productsToShow = trendingProducts.slice(0, count);

        trendingGrid.innerHTML = productsToShow.map(product => {
            const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
            const rating = generateRatingStars(product.rating || 0);

            return `
                <div class="product-item" data-product-id="${product.id}">
                    ${getBadgeHTML(product)}
                    <div class="product-image">
                        <img src="${product.images[0]}" alt="${product.name}" class="img1">
                        ${product.images[1] ? `<img src="${product.images[1]}" alt="${product.name}" class="img2">` : ''}
                        <div class="product-actions">
                            <button class="action-btn add-to-cart-btn" data-product-id="${product.id}" title="Add to Cart">
                                <i class="bi bi-bag"></i>
                            </button>
                            <button class="action-btn add-to-wishlist" data-product-id="${product.id}" title="Add to Wishlist">
                                <i class="bi bi-heart"></i>
                            </button>
                            <button class="action-btn quick-view" data-product-id="${product.id}" title="Quick View">
                                <i class="bi bi-eye"></i>
                            </button>
                            <button class="action-btn share-product" data-product-id="${product.id}" title="Share">
                                <i class="bi bi-share"></i>
                            </button>
                        </div>
                    </div>

                    <div class="product-content">
                        <div class="product-category">${product.category}</div>
                        <h3 class="product-title">
                            <a href="single-product.html?id=${product.id}">${product.name}</a>
                        </h3>
                        <div class="product-rating">
                            <div class="stars">${rating}</div>
                            <span class="review-count">(${product.reviewCount || 0})</span>
                        </div>
                        <div class="product-price">
                            <span class="current-price">$${product.price.toFixed(2)}</span>
                            ${product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Hide load more button if all products are shown
        if (loadMoreBtn) {
            loadMoreBtn.style.display = count >= trendingProducts.length ? 'none' : 'block';
        }
    }

    // Initial render
    renderTrendingProducts(displayedCount);

    // Load more functionality
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            displayedCount = Math.min(displayedCount + 4, trendingProducts.length);
            renderTrendingProducts(displayedCount);
        });
    }
}

// Category Interactions Function
function initCategoryInteractions() {
    const categoryItems = document.querySelectorAll('.category-item');

    categoryItems.forEach(item => {
        const shopBtn = item.querySelector('.btn');
        const category = item.dataset.category;

        // Add hover effects for overlay
        item.addEventListener('mouseenter', function() {
            const overlay = this.querySelector('.category-overlay');
            if (overlay) {
                overlay.style.opacity = '1';
                overlay.style.visibility = 'visible';
            }
        });

        item.addEventListener('mouseleave', function() {
            const overlay = this.querySelector('.category-overlay');
            if (overlay) {
                overlay.style.opacity = '0';
                overlay.style.visibility = 'hidden';
            }
        });

        if (shopBtn) {
            shopBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                // Navigate to shop page with category filter
                showMessage(`Browsing ${category} products...`, 'success');
            });
        }

        // Make entire category clickable
        item.addEventListener('click', function(e) {
            if (!e.target.closest('.btn')) {
                window.location.href = `#shop?category=${category}`;
            }
        });
    });
}

// Helper Functions
function generateRatingStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let stars = '';

    // Full stars
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="bi bi-star-fill star"></i>';
    }

    // Half star
    if (hasHalfStar) {
        stars += '<i class="bi bi-star-half star"></i>';
    }

    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="bi bi-star star empty"></i>';
    }

    return stars;
}

function getBadgeHTML(product) {
    if (product.discount && product.discount > 0) {
        return `<div class="product-badge sale">${product.discount}% OFF</div>`;
    }
    if (product.isNew) {
        return `<div class="product-badge new">NEW</div>`;
    }
    if (product.isHot) {
        return `<div class="product-badge hot">HOT</div>`;
    }
    return '';
}

// Helper function to find parent element
function findParent(element, selector) {
    while (element && element !== document.body) {
        if (element.matches(selector)) {
            return element;
        }
        element = element.parentElement;
    }
    return null;
}

// Function to navigate to the single product page
function goToProductPage(productId) {
        // Redirect to product detail page
        window.location.href = `single-product.html?id=${productId}`;
    }

// Event listener for product clicks
document.addEventListener('click', function(e) {
    // Product title link click for product page
    if (e.target.closest('.product-title a')) {
        // Let the default link behavior handle navigation
        return;
    }

    // Product image click for product page
    const productImage = e.target.closest('.product-image img');
    if (productImage) {
        const productItem = findParent(productImage, '.product-item');
        if (productItem) {
            const productId = productItem.dataset.productId;
            if (productId) {
                e.preventDefault();
                goToProductPage(productId);
            }
        }
    }

    // Handle quick view buttons
    const quickViewBtn = e.target.closest('.quick-view');
    if (quickViewBtn) {
        e.preventDefault();
        const productId = quickViewBtn.dataset.productId;
        if (productId) {
            goToProductPage(productId); // Navigate to product page instead of modal
        }
    }

    // Handle add to cart buttons
    const addToCartBtn = e.target.closest('.add-to-cart-btn');
    if (addToCartBtn) {
        e.preventDefault();
        const productId = addToCartBtn.dataset.productId;
        if (productId) {
            addToCart(productId);
        }
    }

    // Handle add to wishlist buttons
    const addToWishlistBtn = e.target.closest('.add-to-wishlist');
    if (addToWishlistBtn) {
        e.preventDefault();
        const productId = addToWishlistBtn.dataset.productId;
        if (productId) {
            addToWishlist(productId);
        }
    }
});

// Add to cart function
function addToCart(productId) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const product = products.find(p => p.id === productId);
    
    if (product) {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Trigger cart update event
        window.dispatchEvent(new CustomEvent('cartUpdated'));
        
        showSuccessMessage(`${product.name} added to cart!`);
    }
}

// Add to wishlist function
function addToWishlist(productId) {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const product = products.find(p => p.id === productId);
    
    if (product) {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const existingItem = wishlist.find(item => item.id === productId);
        
        if (!existingItem) {
            wishlist.push(product);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            showSuccessMessage(`${product.name} added to wishlist!`);
        } else {
            showErrorMessage(`${product.name} is already in your wishlist!`);
        }
    }
}

// Export for potential module usage
export default {
    showSuccessMessage,
    showErrorMessage,
    initNewsletterModal,
    initScrollAnimations,
    initLazyLoading,
    initTrendingProducts,
    initCategoryInteractions
};