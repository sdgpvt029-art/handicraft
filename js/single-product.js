// Single Product Page JavaScript
export default function singleProductFunc() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        showErrorMessage('Product not found');
        return;
    }

    // Load product data
    loadProductData(productId);

    console.log('🔍 Single product page initialized for product:', productId);
}

async function loadProductData(productId) {
    try {
        // Get products from localStorage or fetch
        let products = localStorage.getItem('products');
        if (!products) {
            const response = await fetch('/js/data.json');
            const data = await response.json();
            localStorage.setItem('products', JSON.stringify(data));
            products = JSON.stringify(data);
        }

        const productsData = JSON.parse(products);
        const product = productsData.find(p => p.id === productId);

        if (!product) {
            showErrorMessage('Product not found');
            return;
        }

        // Update page title and breadcrumb
        document.title = `${product.name} - Artisan Crafts`;
        updateBreadcrumb(product);

        // Render product details
        renderProductDetails(product);

        // Load related products
        loadRelatedProducts(productsData, product.category);

        // Initialize product interactions
        initializeProductInteractions(product);

    } catch (error) {
        console.error('Error loading product data:', error);
        showErrorMessage('Failed to load product details');
    }
}

function updateBreadcrumb(product) {
    const categoryLink = document.getElementById('categoryLink');
    const productName = document.getElementById('productName');

    if (categoryLink) {
        categoryLink.textContent = product.category.charAt(0).toUpperCase() + product.category.slice(1);
        categoryLink.href = `#shop?category=${product.category}`;
    }

    if (productName) {
        productName.textContent = product.name;
    }
}

function renderProductDetails(product) {
    const wrapper = document.getElementById('productDetailsWrapper');
    if (!wrapper) return;

    const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
    const rating = generateRatingStars(product.rating || 0);

    wrapper.innerHTML = `
        <div class="product-details">
            <div class="product-gallery">
                <div class="main-image">
                    <img src="${product.images[0]}" alt="${product.name}" id="mainProductImage">
                    ${getBadgeHTML(product)}
                </div>
                <div class="thumbnail-images">
                    ${product.images.map((img, index) => `
                        <div class="thumbnail ${index === 0 ? 'active' : ''}" data-image="${img}">
                            <img src="${img}" alt="${product.name}">
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h1 class="product-title">${product.name}</h1>

                <div class="product-rating">
                    <div class="rating-stars">${rating}</div>
                    <span class="rating-text">(${product.reviewCount || 0} reviews)</span>
                </div>

                <div class="product-price">
                    <span class="current-price">$${product.price.toFixed(2)}</span>
                    ${product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : ''}
                    ${discount > 0 ? `<span class="discount-badge">-${discount}%</span>` : ''}
                </div>

                <div class="product-description">
                    <p>${product.description || 'Beautiful handcrafted product made with care and attention to detail. Each piece is unique and tells its own story.'}</p>
                </div>

                <div class="product-options">
                    <div class="quantity-selector">
                        <label>Quantity:</label>
                        <div class="quantity-controls">
                            <button class="qty-btn minus" data-action="decrease">-</button>
                            <input type="number" class="qty-input" value="1" min="1" max="10">
                            <button class="qty-btn plus" data-action="increase">+</button>
                        </div>
                    </div>
                </div>

                <div class="product-actions">
                    <button class="btn btn-primary add-to-cart-btn" data-product-id="${product.id}" ${!product.inStock ? 'disabled' : ''}>
                        <i class="bi bi-bag-plus"></i>
                        ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                    <button class="btn btn-outline add-to-wishlist" data-product-id="${product.id}">
                        <i class="bi bi-heart"></i>
                        Add to Wishlist
                    </button>
                </div>

                <div class="product-features">
                    <div class="feature-item">
                        <i class="bi bi-truck"></i>
                        <span>Free Shipping on orders over $50</span>
                    </div>
                    <div class="feature-item">
                        <i class="bi bi-arrow-return-left"></i>
                        <span>30-day return policy</span>
                    </div>
                    <div class="feature-item">
                        <i class="bi bi-shield-check"></i>
                        <span>Authenticity guaranteed</span>
                    </div>
                </div>

                <div class="share-product">
                    <span>Share:</span>
                    <div class="share-buttons">
                        <button class="share-btn" data-platform="facebook"><i class="bi bi-facebook"></i></button>
                        <button class="share-btn" data-platform="twitter"><i class="bi bi-twitter"></i></button>
                        <button class="share-btn" data-platform="pinterest"><i class="bi bi-pinterest"></i></button>
                        <button class="share-btn" data-platform="copy"><i class="bi bi-link-45deg"></i></button>
                    </div>
                </div>
            </div>
        </div>

        <div class="product-tabs">
            <div class="tab-nav">
                <button class="tab-button active" data-tab="description">Description</button>
                <button class="tab-button" data-tab="reviews">Reviews (${product.reviewCount || 0})</button>
                <button class="tab-button" data-tab="shipping">Shipping Info</button>
            </div>

            <div class="tab-content">
                <div class="tab-panel active" id="description">
                    <h3>Product Description</h3>
                    <p>${product.description || 'This beautiful handcrafted piece represents the finest in artisan craftsmanship. Made with premium materials and traditional techniques, each item is unique and built to last.'}</p>
                    <ul>
                        <li>Handmade with care by skilled artisans</li>
                        <li>Premium quality materials</li>
                        <li>Unique design - no two pieces exactly alike</li>
                        <li>Sustainable and eco-friendly production</li>
                    </ul>
                </div>

                <div class="tab-panel" id="reviews">
                    <div class="reviews-summary">
                        <div class="rating-overview">
                            <div class="average-rating">
                                <span class="rating-number">${product.rating || 4.5}</span>
                                <div class="rating-stars">${rating}</div>
                                <span class="total-reviews">${product.reviewCount || 0} reviews</span>
                            </div>
                        </div>
                    </div>

                    <div class="reviews-list">
                        <div class="review-item">
                            <div class="reviewer-info">
                                <strong>Sarah M.</strong>
                                <div class="rating-stars">${generateRatingStars(5)}</div>
                            </div>
                            <p>"Beautiful craftsmanship and excellent quality. Exactly what I was looking for!"</p>
                            <small class="review-date">March 15, 2024</small>
                        </div>

                        <div class="review-item">
                            <div class="reviewer-info">
                                <strong>John D.</strong>
                                <div class="rating-stars">${generateRatingStars(4)}</div>
                            </div>
                            <p>"Great product, fast shipping. Very happy with my purchase."</p>
                            <small class="review-date">March 10, 2024</small>
                        </div>
                    </div>
                </div>

                <div class="tab-panel" id="shipping">
                    <h3>Shipping Information</h3>
                    <div class="shipping-options">
                        <div class="shipping-option">
                            <strong>Standard Shipping (5-7 business days)</strong>
                            <span>Free on orders over $50</span>
                        </div>
                        <div class="shipping-option">
                            <strong>Express Shipping (2-3 business days)</strong>
                            <span>$9.99</span>
                        </div>
                        <div class="shipping-option">
                            <strong>Overnight Shipping (1 business day)</strong>
                            <span>$19.99</span>
                        </div>
                    </div>

                    <h4>Return Policy</h4>
                    <p>We offer a 30-day return policy on all handmade items. Items must be returned in original condition.</p>
                </div>
            </div>
        </div>
    `;
}

function loadRelatedProducts(products, category) {
    const relatedProductsList = document.getElementById('relatedProductsList');
    if (!relatedProductsList) return;

    const relatedProducts = products
        .filter(p => p.category === category)
        .slice(0, 8);

    relatedProductsList.innerHTML = relatedProducts.map(product => `
        <li class="glide__slide">
            <div class="product-item" data-product-id="${product.id}">
                ${getBadgeHTML(product)}
                <div class="product-image">
                    <img src="${product.images[0]}" alt="${product.name}">
                    <div class="product-actions">
                        <button class="action-btn quick-view" data-product-id="${product.id}">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="action-btn add-to-wishlist" data-product-id="${product.id}">
                            <i class="bi bi-heart"></i>
                        </button>
                    </div>
                </div>
                <div class="product-content">
                    <h3 class="product-title">
                        <a href="single-product.html?id=${product.id}">${product.name}</a>
                    </h3>
                    <div class="product-price">
                        <span class="current-price">$${product.price.toFixed(2)}</span>
                        ${product.oldPrice ? `<span class="old-price">$${product.oldPrice.toFixed(2)}</span>` : ''}
                    </div>
                </div>
            </div>
        </li>
    `).join('');

    // Initialize related products carousel
    if (window.Glide) {
        new window.Glide('#relatedProductsCarousel', {
            type: 'carousel',
            perView: 4,
            gap: 20,
            breakpoints: {
                1200: { perView: 3 },
                768: { perView: 2 },
                480: { perView: 1 }
            }
        }).mount();
    }
}

function initializeProductInteractions(product) {
    // Image gallery
    const thumbnails = document.querySelectorAll('.thumbnail');
    const mainImage = document.getElementById('mainProductImage');

    thumbnails.forEach(thumb => {
        thumb.addEventListener('click', function() {
            const newImage = this.dataset.image;
            if (mainImage) {
                mainImage.src = newImage;
            }

            thumbnails.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Quantity controls
    const qtyInput = document.querySelector('.qty-input');
    const qtyButtons = document.querySelectorAll('.qty-btn');

    qtyButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const action = this.dataset.action;
            let currentValue = parseInt(qtyInput.value);

            if (action === 'increase' && currentValue < 10) {
                qtyInput.value = currentValue + 1;
            } else if (action === 'decrease' && currentValue > 1) {
                qtyInput.value = currentValue - 1;
            }
        });
    });

    // Tab switching
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab;

            tabButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            tabPanels.forEach(p => p.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Add to cart
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', function() {
            const quantity = parseInt(qtyInput.value);
            addToCart(product, quantity);
        });
    }

    // Wishlist
    const wishlistBtn = document.querySelector('.add-to-wishlist');
    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', function() {
            toggleWishlist(product.id, this);
        });
    }

    // Share buttons
    const shareButtons = document.querySelectorAll('.share-btn');
    shareButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const platform = this.dataset.platform;
            shareProduct(product, platform);
        });
    });
}

function addToCart(product, quantity) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity: quantity
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));

    showSuccessMessage(`Added ${quantity} ${product.name} to cart!`);
}

function toggleWishlist(productId, btn) {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const isInWishlist = wishlist.includes(productId);

    if (isInWishlist) {
        const index = wishlist.indexOf(productId);
        wishlist.splice(index, 1);
        btn.innerHTML = '<i class="bi bi-heart"></i> Add to Wishlist';
        showSuccessMessage('Removed from wishlist');
    } else {
        wishlist.push(productId);
        btn.innerHTML = '<i class="bi bi-heart-fill"></i> In Wishlist';
        showSuccessMessage('Added to wishlist!');
    }

    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function shareProduct(product, platform) {
    const url = window.location.href;
    const title = product.name;
    const text = `Check out this handmade ${product.category}: ${product.name}`;

    switch (platform) {
        case 'facebook':
            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
            break;
        case 'twitter':
            window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
            break;
        case 'pinterest':
            window.open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&description=${encodeURIComponent(text)}&media=${encodeURIComponent(product.images[0])}`);
            break;
        case 'copy':
            navigator.clipboard.writeText(url).then(() => {
                showSuccessMessage('Product link copied to clipboard!');
            });
            break;
    }
}

function generateRatingStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    let stars = '';

    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="bi bi-star-fill star"></i>';
    }

    if (hasHalfStar) {
        stars += '<i class="bi bi-star-half star"></i>';
    }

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

function showSuccessMessage(message) {
    showMessage(message, 'success');
}

function showErrorMessage(message) {
    showMessage(message, 'error');
}

function showMessage(message, type) {
    const event = new CustomEvent('showMessage', {
        detail: { message, type }
    });
    window.dispatchEvent(event);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('single-product.html')) {
        singleProductFunc();
    }
});

// Export for module usage
export default singleProductFunc;