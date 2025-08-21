// Wishlist page functionality
export default function wishlistPageFunc() {
    loadWishlistPage();
    console.log('❤️ Wishlist page functionality initialized');
}

function loadWishlistPage() {
    const wishlistContent = document.getElementById('wishlistContent');
    if (!wishlistContent) return;
    
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    
    if (wishlist.length === 0) {
        showEmptyWishlist(wishlistContent);
        return;
    }
    
    renderWishlistItems(wishlistContent, wishlist);
    initWishlistInteractions();
}

function showEmptyWishlist(container) {
    container.innerHTML = `
        <div class="empty-wishlist">
            <div class="empty-wishlist-content">
                <i class="bi bi-heart" style="font-size: 4rem; color: #ccc; margin-bottom: 1rem;"></i>
                <h2>Your wishlist is empty</h2>
                <p>Save your favorite handmade products here for later!</p>
                <a href="index.html" class="btn btn-primary">Start Shopping</a>
            </div>
        </div>
    `;
}

function renderWishlistItems(container, wishlist) {
    container.innerHTML = `
        <div class="wishlist-header">
            <h2>My Wishlist (${wishlist.length} items)</h2>
            <button class="btn btn-secondary clear-wishlist">Clear Wishlist</button>
        </div>
        
        <div class="wishlist-grid">
            ${wishlist.map(item => `
                <div class="wishlist-item" data-product-id="${item.id}">
                    <div class="item-image">
                        <img src="${item.image}" alt="${item.name}">
                        <button class="remove-from-wishlist" data-product-id="${item.id}" title="Remove from wishlist">
                            <i class="bi bi-x"></i>
                        </button>
                    </div>
                    
                    <div class="item-content">
                        <div class="item-category">${item.category}</div>
                        <h3 class="item-name">
                            <a href="single-product.html?id=${item.id}">${item.name}</a>
                        </h3>
                        <div class="item-price">$${item.price.toFixed(2)}</div>
                        <div class="item-date">Added ${formatDate(item.addedAt)}</div>
                        
                        <div class="item-actions">
                            <button class="btn btn-primary add-to-cart-btn" data-product-id="${item.id}">
                                <i class="bi bi-bag"></i>
                                Add to Cart
                            </button>
                            <a href="single-product.html?id=${item.id}" class="btn btn-outline">
                                View Details
                            </a>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
        
        <div class="wishlist-actions">
            <button class="btn btn-primary add-all-to-cart">Add All to Cart</button>
            <button class="btn btn-outline share-wishlist">Share Wishlist</button>
        </div>
    `;
}

function initWishlistInteractions() {
    // Remove from wishlist
    const removeButtons = document.querySelectorAll('.remove-from-wishlist');
    removeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.productId;
            removeFromWishlist(productId);
        });
    });
    
    // Add to cart
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    addToCartButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.productId;
            addWishlistItemToCart(productId);
        });
    });
    
    // Clear wishlist
    const clearWishlistBtn = document.querySelector('.clear-wishlist');
    if (clearWishlistBtn) {
        clearWishlistBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to clear your wishlist?')) {
                clearWishlist();
            }
        });
    }
    
    // Add all to cart
    const addAllBtn = document.querySelector('.add-all-to-cart');
    if (addAllBtn) {
        addAllBtn.addEventListener('click', function() {
            addAllToCart();
        });
    }
    
    // Share wishlist
    const shareBtn = document.querySelector('.share-wishlist');
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            shareWishlist();
        });
    }
}

function removeFromWishlist(productId) {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const updatedWishlist = wishlist.filter(item => item.id !== productId);
    
    localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
    loadWishlistPage(); // Refresh the page
    updateHeaderWishlist();
    showMessage('Item removed from wishlist', 'success');
}

async function addWishlistItemToCart(productId) {
    try {
        // Get product details
        const response = await fetch('js/data.json');
        const products = await response.json();
        const product = products.find(p => p.id === productId);
        
        if (!product) {
            showMessage('Product not found', 'error');
            return;
        }
        
        // Add to cart
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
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
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateHeaderCart();
        showMessage(`${product.name} added to cart!`, 'success');
        
    } catch (error) {
        console.error('Error adding to cart:', error);
        showMessage('Error adding item to cart', 'error');
    }
}

function clearWishlist() {
    localStorage.removeItem('wishlist');
    loadWishlistPage();
    updateHeaderWishlist();
    showMessage('Wishlist cleared', 'success');
}

async function addAllToCart() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    
    if (wishlist.length === 0) {
        showMessage('Wishlist is empty', 'info');
        return;
    }
    
    try {
        // Get product details for all wishlist items
        const response = await fetch('js/data.json');
        const products = await response.json();
        
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        let addedCount = 0;
        
        wishlist.forEach(wishItem => {
            const product = products.find(p => p.id === wishItem.id);
            if (product) {
                const existingItem = cart.find(item => item.id === wishItem.id);
                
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
                addedCount++;
            }
        });
        
        localStorage.setItem('cart', JSON.stringify(cart));
        updateHeaderCart();
        showMessage(`${addedCount} items added to cart!`, 'success');
        
    } catch (error) {
        console.error('Error adding all to cart:', error);
        showMessage('Error adding items to cart', 'error');
    }
}

function shareWishlist() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    
    if (wishlist.length === 0) {
        showMessage('Wishlist is empty', 'info');
        return;
    }
    
    // Create shareable content
    const wishlistText = `Check out my wishlist from Artisan Crafts! I've saved ${wishlist.length} beautiful handmade products.`;
    const url = window.location.origin;
    
    if (navigator.share) {
        navigator.share({
            title: 'My Artisan Crafts Wishlist',
            text: wishlistText,
            url: url,
        });
    } else {
        // Fallback: copy to clipboard
        const shareText = `${wishlistText}\n${url}`;
        navigator.clipboard.writeText(shareText).then(() => {
            showMessage('Wishlist link copied to clipboard!', 'success');
        });
    }
}

function formatDate(dateString) {
    if (!dateString) return 'recently';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'today';
    if (diffDays === 2) return 'yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    if (diffDays <= 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    
    return date.toLocaleDateString();
}

function updateHeaderCart() {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const cartCount = document.getElementById('cartCount');
    
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

function updateHeaderWishlist() {
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const wishlistCount = document.getElementById('wishlistCount');
    
    if (wishlistCount) {
        wishlistCount.textContent = wishlist.length;
        wishlistCount.style.display = wishlist.length > 0 ? 'flex' : 'none';
    }
}

function showMessage(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast-message toast-${type}`;
    toast.textContent = message;
    
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#e51414' : '#2196F3'};
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideInFromRight 0.3s ease-out;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutToRight 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Initialize wishlist page functionality
document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.wishlist-container')) {
        wishlistPageFunc();
    }
});