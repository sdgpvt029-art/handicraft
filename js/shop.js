
// Shop Page Functionality
document.addEventListener('DOMContentLoaded', function() {
    initShopPage();
});

function initShopPage() {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const shopGrid = document.getElementById('shopProductsGrid');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortFilter = document.getElementById('sortFilter');
    const priceFilter = document.getElementById('priceRange');
    const loadMoreBtn = document.getElementById('loadMoreProducts');

    let filteredProducts = [...products];
    let displayedCount = 12;

    // Check URL parameters for filters
    const urlParams = new URLSearchParams(window.location.search);
    const categoryParam = urlParams.get('category');
    const filterParam = urlParams.get('filter');

    if (categoryParam && categoryFilter) {
        categoryFilter.value = categoryParam;
    }

    // Initial render
    renderProducts();

    // Event listeners
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterProducts);
    }
    
    if (sortFilter) {
        sortFilter.addEventListener('change', filterProducts);
    }
    
    if (priceFilter) {
        priceFilter.addEventListener('change', filterProducts);
    }
    
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreProducts);
    }

    function filterProducts() {
        const category = categoryFilter ? categoryFilter.value : '';
        const sort = sortFilter ? sortFilter.value : 'featured';
        const priceRange = priceFilter ? priceFilter.value : '';

        // Filter by category
        filteredProducts = category ? 
            products.filter(p => p.category === category) : 
            [...products];

        // Filter by price
        if (priceRange) {
            const [min, max] = priceRange.split('-').map(p => p.replace('+', ''));
            filteredProducts = filteredProducts.filter(p => {
                if (max) {
                    return p.price >= parseInt(min) && p.price <= parseInt(max);
                } else {
                    return p.price >= parseInt(min);
                }
            });
        }

        // Sort products
        switch (sort) {
            case 'price-low':
                filteredProducts.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filteredProducts.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            case 'newest':
                filteredProducts.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
                break;
            default:
                filteredProducts.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        }

        displayedCount = 12;
        renderProducts();
    }

    function renderProducts() {
        if (!shopGrid) return;

        const productsToShow = filteredProducts.slice(0, displayedCount);

        shopGrid.innerHTML = productsToShow.map(product => {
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

        // Show/hide load more button
        if (loadMoreBtn) {
            loadMoreBtn.style.display = displayedCount >= filteredProducts.length ? 'none' : 'block';
        }
    }

    function loadMoreProducts() {
        displayedCount += 12;
        renderProducts();
    }

    function generateRatingStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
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

    console.log('✅ Shop page initialized');
}
