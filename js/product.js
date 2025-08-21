// Product Display and Management
export default function productFunc(products) {
    if (!products || !Array.isArray(products)) {
        console.error('Invalid products data provided');
        return;
    }
    
    // Helper function to find parent element (replaces closest for compatibility)
    function findParent(element, selector) {
        if (!element) return null;
        
        // Check if current element matches
        if (element.matches && element.matches(selector)) {
            return element;
        }
        
        // Check if element has the class directly
        if (selector.startsWith('.')) {
            const className = selector.slice(1);
            if (element.classList && element.classList.contains(className)) {
                return element;
            }
        }
        
        // Traverse up the DOM tree
        let current = element.parentElement;
        while (current && current !== document.body) {
            if (current.matches && current.matches(selector)) {
                return current;
            }
            
            // Check class directly for older browsers
            if (selector.startsWith('.')) {
                const className = selector.slice(1);
                if (current.classList && current.classList.contains(className)) {
                    return current;
                }
            }
            
            current = current.parentElement;
        }
        
        return null;
    }
    
    const productsList = document.getElementById('productsList');
    
    if (!productsList) {
        console.warn('Products list container not found');
        return;
    }
    
    // Initialize products display
    displayFeaturedProducts(products);
    
    // Add event listeners for product interactions
    addProductEventListeners();
    
    function displayFeaturedProducts(productsData) {
        const featuredProducts = productsData.filter(product => product.featured).slice(0, 8);
        
        if (featuredProducts.length === 0) {
            productsList.innerHTML = '<li class="glide__slide"><p>No featured products available</p></li>';
            return;
        }
        
        productsList.innerHTML = featuredProducts.map(product => createProductHTML(product)).join('');
        
        // Also populate grid view
        const featuredGrid = document.getElementById('featuredProductsGrid');
        if (featuredGrid) {
            const gridProducts = productsData.filter(product => product.featured).slice(8, 16);
            featuredGrid.innerHTML = gridProducts.map(product => createGridProductHTML(product)).join('');
        }
        
        // Add stagger animation classes
        const productItems = productsList.querySelectorAll('.product-item');
        productItems.forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
        });
    }
    
    function createGridProductHTML(product) {
        const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
        const rating = generateRatingStars(product.rating || 0);
        const badge = getBadgeType(product);
        
        return `
            <div class="product-item" data-product-id="${product.id}">
                ${badge ? `<div class="product-badge ${badge.type}">${badge.text}</div>` : ''}
                
                <div class="product-image" onclick="goToProductPage('${product.id}')">
                    <img class="img1" src="${product.images[0]}" alt="${product.name}" loading="lazy">
                    ${product.images[1] ? `<img class="img2" src="${product.images[1]}" alt="${product.name}" loading="lazy">` : ''}
                </div>
                
                <div class="product-actions">
                    <button class="product-action-btn add-to-wishlist" title="Add to Wishlist" data-product-id="${product.id}">
                        <i class="bi bi-heart"></i>
                    </button>
                    <button class="product-action-btn quick-view" title="Quick View" data-product-id="${product.id}">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="product-action-btn share-product" title="Share" data-product-id="${product.id}">
                        <i class="bi bi-share"></i>
                    </button>
                </div>
                
                <div class="product-info">
                    <div class="product-category">${product.category}</div>
                    <h3 class="product-title" onclick="goToProductPage('${product.id}')">${product.name}</h3>
                    
                    <div class="product-rating">
                        <div class="rating-stars">${rating}</div>
                        <span class="rating-text">(${product.reviewCount || 0} reviews)</span>
                    </div>
                    
                    <div class="product-price">
                        <span class="price-current">$${product.price.toFixed(2)}</span>
                        ${product.oldPrice ? `<span class="price-old">$${product.oldPrice.toFixed(2)}</span>` : ''}
                        ${discount > 0 ? `<span class="price-discount">-${discount}%</span>` : ''}
                    </div>
                    
                    <div class="stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                        ${product.inStock ? 'In Stock' : 'Out of Stock'}
                    </div>
                    
                    <button class="add-to-cart-btn" data-product-id="${product.id}" ${!product.inStock ? 'disabled' : ''}>
                        <i class="bi bi-bag-plus"></i>
                        ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                </div>
            </div>
        `;
    }

    function createProductHTML(product) {
        const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
        const rating = generateRatingStars(product.rating || 0);
        const badge = getBadgeType(product);
        
        return `
            <li class="glide__slide">
                <div class="product-item" data-product-id="${product.id}">
                    ${badge ? `<div class="product-badge ${badge.type}">${badge.text}</div>` : ''}
                    
                    <div class="product-image">
                        <img class="img1" src="${product.images[0]}" alt="${product.name}" loading="lazy">
                        ${product.images[1] ? `<img class="img2" src="${product.images[1]}" alt="${product.name}" loading="lazy">` : ''}
                    </div>
                    
                    <div class="product-actions">
                        <button class="product-action-btn add-to-wishlist" title="Add to Wishlist" data-product-id="${product.id}">
                            <i class="bi bi-heart"></i>
                        </button>
                        <button class="product-action-btn quick-view" title="Quick View" data-product-id="${product.id}">
                            <i class="bi bi-eye"></i>
                        </button>
                        <button class="product-action-btn share-product" title="Share" data-product-id="${product.id}">
                            <i class="bi bi-share"></i>
                        </button>
                    </div>
                    
                    <div class="product-info">
                        <div class="product-category">${product.category}</div>
                        <h3 class="product-title">${product.name}</h3>
                        
                        <div class="product-rating">
                            <div class="rating-stars">${rating}</div>
                            <span class="rating-text">(${product.reviewCount || 0} reviews)</span>
                        </div>
                        
                        <div class="product-price">
                            <span class="price-current">$${product.price.toFixed(2)}</span>
                            ${product.oldPrice ? `<span class="price-old">$${product.oldPrice.toFixed(2)}</span>` : ''}
                            ${discount > 0 ? `<span class="price-discount">-${discount}%</span>` : ''}
                        </div>
                        
                        <div class="stock-status ${product.inStock ? 'in-stock' : 'out-of-stock'}">
                            ${product.inStock ? 'In Stock' : 'Out of Stock'}
                        </div>
                        
                        <button class="add-to-cart-btn" data-product-id="${product.id}" ${!product.inStock ? 'disabled' : ''}>
                            <i class="bi bi-bag-plus"></i>
                            ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                    </div>
                </div>
            </li>
        `;
    }
    
    function generateRatingStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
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
    
    function getBadgeType(product) {
        if (product.discount && product.discount > 0) {
            return { type: 'sale', text: `${product.discount}% OFF` };
        }
        if (product.isNew) {
            return { type: 'new', text: 'NEW' };
        }
        if (product.isHot) {
            return { type: 'hot', text: 'HOT' };
        }
        return null;
    }
    
    function addProductEventListeners() {
        // Add to cart functionality
        document.addEventListener('click', function(e) {
            const cartBtn = findParent(e.target, '.add-to-cart-btn');
            if (cartBtn) {
                const productId = cartBtn.dataset.productId;
                addToCart(productId);
            }
            
            // Wishlist functionality
            const wishlistBtn = findParent(e.target, '.add-to-wishlist');
            if (wishlistBtn) {
                const productId = wishlistBtn.dataset.productId;
                toggleWishlist(productId, wishlistBtn);
            }
            
            // Quick view functionality
            const quickViewBtn = findParent(e.target, '.quick-view');
            if (quickViewBtn) {
                const productId = quickViewBtn.dataset.productId;
                showQuickView(productId);
            }
            
            // Share functionality
            const shareBtn = findParent(e.target, '.share-product');
            if (shareBtn) {
                const productId = shareBtn.dataset.productId;
                shareProduct(productId);
            }
            
            // Product title click for product page
            const titleBtn = findParent(e.target, '.product-title');
            if (titleBtn) {
                const productItem = findParent(titleBtn, '.product-item');
                if (productItem) {
                    const productId = productItem.dataset.productId;
                    goToProductPage(productId);
                }
            }
        });
        
        // Product hover effects
        document.addEventListener('mouseenter', function(e) {
            const productItem = findParent(e.target, '.product-item');
            if (productItem) {
                productItem.classList.add('hovered');
            }
        }, true);
        
        document.addEventListener('mouseleave', function(e) {
            const productItem = findParent(e.target, '.product-item');
            if (productItem) {
                productItem.classList.remove('hovered');
            }
        }, true);
    }
    
    function addToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) {
            console.error('Product not found:', productId);
            return;
        }
        
        if (!product.inStock) {
            showMessage('This product is currently out of stock', 'error');
            return;
        }
        
        // Get existing cart
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        // Check if product already exists in cart
        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.images[0],
                category: product.category,
                quantity: 1
            });
        }
        
        // Save to localStorage
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Dispatch cart updated event
        window.dispatchEvent(new Event('cartUpdated'));
        
        // Visual feedback
        const btn = document.querySelector(`[data-product-id="${productId}"].add-to-cart-btn`);
        if (btn) {
            const originalText = btn.innerHTML;
            btn.innerHTML = '<i class="bi bi-check2"></i> Added!';
            btn.classList.add('success');
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('success');
            }, 2000);
        }
        
        showMessage(`${product.name} added to cart!`, 'success');
    }
    
    function toggleWishlist(productId, btn) {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const isInWishlist = wishlist.includes(productId);
        
        if (isInWishlist) {
            const index = wishlist.indexOf(productId);
            wishlist.splice(index, 1);
            btn.classList.remove('active');
            btn.innerHTML = '<i class="bi bi-heart"></i>';
            showMessage('Removed from wishlist', 'info');
        } else {
            wishlist.push(productId);
            btn.classList.add('active');
            btn.innerHTML = '<i class="bi bi-heart-fill"></i>';
            showMessage('Added to wishlist!', 'success');
        }
        
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        
        // Dispatch wishlist updated event
        window.dispatchEvent(new Event('wishlistUpdated'));
    }
    
    function showQuickView(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        // Create quick view modal
        const quickViewHTML = `
            <div class="modal-overlay quick-view-modal active" id="quickViewModal">
                <div class="modal-content quick-view-content">
                    <div class="modal-header">
                        <h3>Quick View</h3>
                        <button class="modal-close" onclick="closeQuickView()">
                            <i class="bi bi-x"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="quick-view-product">
                            <div class="quick-view-images">
                                <img src="${product.images[0]}" alt="${product.name}">
                            </div>
                            <div class="quick-view-info">
                                <div class="product-category">${product.category}</div>
                                <h3 class="product-title">${product.name}</h3>
                                <div class="product-rating">
                                    <div class="rating-stars">${generateRatingStars(product.rating || 0)}</div>
                                </div>
                                <div class="product-price">
                                    <span class="price-current">$${product.price.toFixed(2)}</span>
                                    ${product.oldPrice ? `<span class="price-old">$${product.oldPrice.toFixed(2)}</span>` : ''}
                                </div>
                                <p class="product-description">${product.description || 'Beautiful handcrafted product made with care and attention to detail.'}</p>
                                <div class="quick-view-actions">
                                    <button class="btn btn-primary add-to-cart-btn" data-product-id="${product.id}" ${!product.inStock ? 'disabled' : ''}>
                                        <i class="bi bi-bag-plus"></i>
                                        ${product.inStock ? 'Add to Cart' : 'Out of Stock'}
                                    </button>
                                    <button class="btn btn-white" onclick="goToProductPage('${product.id}')">
                                        View Full Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add to page
        document.body.insertAdjacentHTML('beforeend', quickViewHTML);
        
        // Add styles if not exists
        addQuickViewStyles();
    }
    
    function addQuickViewStyles() {
        if (document.querySelector('#quick-view-styles')) return;
        
        const styles = document.createElement('style');
        styles.id = 'quick-view-styles';
        styles.textContent = `
            .quick-view-content {
                max-width: 800px;
                width: 90%;
            }
            
            .quick-view-product {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 2rem;
            }
            
            .quick-view-images img {
                width: 100%;
                height: 300px;
                object-fit: cover;
                border-radius: 8px;
            }
            
            .quick-view-actions {
                display: flex;
                gap: 1rem;
                margin-top: 1.5rem;
            }
            
            @media (max-width: 768px) {
                .quick-view-product {
                    grid-template-columns: 1fr;
                    gap: 1rem;
                }
                
                .quick-view-actions {
                    flex-direction: column;
                }
            }
        `;
        document.head.appendChild(styles);
    }
    
    function shareProduct(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;
        
        const shareData = {
            title: product.name,
            text: `Check out this handmade ${product.category}: ${product.name}`,
            url: `${window.location.origin}/product/${productId}`
        };
        
        if (navigator.share) {
            navigator.share(shareData).catch(err => console.log('Error sharing:', err));
        } else {
            // Fallback: copy to clipboard
            const textToCopy = `${shareData.title} - ${shareData.url}`;
            navigator.clipboard.writeText(textToCopy).then(() => {
                showMessage('Product link copied to clipboard!', 'success');
            }).catch(() => {
                showMessage('Could not copy link', 'error');
            });
        }
    }
    
    function goToProductPage(productId) {
        // Redirect to product detail page
        window.location.href = `single-product.html?id=${productId}`;
    }
    
    // Make function globally available
    window.goToProductPage = goToProductPage;
    
    function showMessage(message, type) {
        // Dispatch custom event for message display
        const event = new CustomEvent('showMessage', {
            detail: { message, type }
        });
        window.dispatchEvent(event);
    }
    
    // Global functions for modal
    window.closeQuickView = function() {
        const modal = document.getElementById('quickViewModal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    };
    
    window.goToProductPage = goToProductPage;
    
    // Initialize wishlist states
    function initializeWishlistStates() {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        wishlist.forEach(productId => {
            const btn = document.querySelector(`[data-product-id="${productId}"].add-to-wishlist`);
            if (btn) {
                btn.classList.add('active');
                btn.innerHTML = '<i class="bi bi-heart-fill"></i>';
            }
        });
    }
    
    // Initialize after DOM is loaded
    setTimeout(initializeWishlistStates, 100);
    
    console.log('✅ Product functionality initialized with', products.length, 'products');
    
    return {
        displayFeaturedProducts,
        addToCart,
        toggleWishlist,
        showQuickView
    };
}

