// Cart page functionality
export default function cartPageFunc() {
    loadCartPage();
    console.log('🛒 Cart page functionality initialized');
}

function loadCartPage() {
    const cartContent = document.getElementById('cartContent');
    if (!cartContent) return;
    
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    if (cart.length === 0) {
        showEmptyCart(cartContent);
        return;
    }
    
    renderCartItems(cartContent, cart);
    initCartInteractions();
}

function showEmptyCart(container) {
    container.innerHTML = `
        <div class="empty-cart">
            <div class="empty-cart-content">
                <i class="bi bi-bag" style="font-size: 4rem; color: #ccc; margin-bottom: 1rem;"></i>
                <h2>Your cart is empty</h2>
                <p>Add some beautiful handmade products to your cart to get started!</p>
                <a href="index.html" class="btn btn-primary">Continue Shopping</a>
            </div>
        </div>
    `;
}

function renderCartItems(container, cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 10;
    const total = subtotal + shipping;
    
    container.innerHTML = `
        <div class="cart-page-grid">
            <div class="cart-items">
                <div class="cart-header">
                    <h2>Cart Items (${cart.length})</h2>
                </div>
                
                <div class="cart-items-list">
                    ${cart.map(item => `
                        <div class="cart-item" data-product-id="${item.id}">
                            <div class="item-image">
                                <img src="${item.image}" alt="${item.name}">
                            </div>
                            
                            <div class="item-details">
                                <h3 class="item-name">
                                    <a href="single-product.html?id=${item.id}">${item.name}</a>
                                </h3>
                                <div class="item-category">${item.category}</div>
                                <div class="item-price">$${item.price.toFixed(2)}</div>
                            </div>
                            
                            <div class="item-quantity">
                                <div class="quantity-controls">
                                    <button class="quantity-btn minus" data-action="decrease" data-product-id="${item.id}">
                                        <i class="bi bi-dash"></i>
                                    </button>
                                    <input type="number" class="quantity-input" value="${item.quantity}" min="1" max="10" data-product-id="${item.id}">
                                    <button class="quantity-btn plus" data-action="increase" data-product-id="${item.id}">
                                        <i class="bi bi-plus"></i>
                                    </button>
                                </div>
                            </div>
                            
                            <div class="item-total">
                                <span class="total-price">$${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                            
                            <div class="item-actions">
                                <button class="btn-icon remove-item" data-product-id="${item.id}" title="Remove item">
                                    <i class="bi bi-trash"></i>
                                </button>
                                <button class="btn-icon move-to-wishlist" data-product-id="${item.id}" title="Move to wishlist">
                                    <i class="bi bi-heart"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="cart-actions">
                    <button class="btn btn-secondary clear-cart">Clear Cart</button>
                    <a href="index.html" class="btn btn-outline">Continue Shopping</a>
                </div>
            </div>
            
            <div class="cart-summary">
                <div class="summary-card">
                    <h3>Order Summary</h3>
                    
                    <div class="summary-row">
                        <span>Subtotal</span>
                        <span>$${subtotal.toFixed(2)}</span>
                    </div>
                    
                    <div class="summary-row">
                        <span>Shipping</span>
                        <span>${shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                    </div>
                    
                    ${shipping > 0 ? `
                        <div class="shipping-notice">
                            <i class="bi bi-info-circle"></i>
                            Free shipping on orders over $50
                        </div>
                    ` : ''}
                    
                    <hr>
                    
                    <div class="summary-row total">
                        <span>Total</span>
                        <span>$${total.toFixed(2)}</span>
                    </div>
                    
                    <div class="summary-actions">
                        <button class="btn btn-primary btn-full checkout-btn">
                            Proceed to Checkout
                            <i class="bi bi-arrow-right"></i>
                        </button>
                        
                        <div class="payment-methods">
                            <span>We accept:</span>
                            <div class="payment-icons">
                                <i class="bi bi-credit-card"></i>
                                <i class="bi bi-paypal"></i>
                                <i class="bi bi-apple"></i>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="promo-code">
                    <h4>Promo Code</h4>
                    <div class="promo-form">
                        <input type="text" placeholder="Enter promo code" class="promo-input">
                        <button class="btn btn-secondary apply-promo">Apply</button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function initCartInteractions() {
    // Quantity controls
    const quantityBtns = document.querySelectorAll('.quantity-btn');
    const quantityInputs = document.querySelectorAll('.quantity-input');
    
    quantityBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.productId;
            const action = this.dataset.action;
            updateQuantity(productId, action);
        });
    });
    
    quantityInputs.forEach(input => {
        input.addEventListener('change', function() {
            const productId = this.dataset.productId;
            const newQuantity = parseInt(this.value);
            
            if (newQuantity < 1 || newQuantity > 10) {
                this.value = Math.max(1, Math.min(10, newQuantity));
            }
            
            updateItemQuantity(productId, parseInt(this.value));
        });
    });
    
    // Remove items
    const removeButtons = document.querySelectorAll('.remove-item');
    removeButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.productId;
            removeFromCart(productId);
        });
    });
    
    // Move to wishlist
    const wishlistButtons = document.querySelectorAll('.move-to-wishlist');
    wishlistButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const productId = this.dataset.productId;
            moveToWishlist(productId);
        });
    });
    
    // Clear cart
    const clearCartBtn = document.querySelector('.clear-cart');
    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to clear your cart?')) {
                clearCart();
            }
        });
    }
    
    // Checkout
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            showMessage('Checkout functionality is not available in demo mode', 'info');
        });
    }
    
    // Promo code
    const promoBtn = document.querySelector('.apply-promo');
    if (promoBtn) {
        promoBtn.addEventListener('click', function() {
            const promoInput = document.querySelector('.promo-input');
            const code = promoInput.value.trim();
            
            if (!code) {
                showMessage('Please enter a promo code', 'error');
                return;
            }
            
            // Demo promo codes
            if (code.toLowerCase() === 'welcome10') {
                showMessage('Promo code applied! 10% discount added', 'success');
            } else {
                showMessage('Invalid promo code', 'error');
            }
        });
    }
}

function updateQuantity(productId, action) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = cart.find(item => item.id === productId);
    
    if (!item) return;
    
    if (action === 'increase' && item.quantity < 10) {
        item.quantity += 1;
    } else if (action === 'decrease' && item.quantity > 1) {
        item.quantity -= 1;
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCartPage(); // Refresh the page
    updateHeaderCart();
}

function updateItemQuantity(productId, quantity) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = cart.find(item => item.id === productId);
    
    if (!item) return;
    
    item.quantity = quantity;
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCartPage(); // Refresh the page
    updateHeaderCart();
}

function removeFromCart(productId) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const updatedCart = cart.filter(item => item.id !== productId);
    
    localStorage.setItem('cart', JSON.stringify(updatedCart));
    loadCartPage(); // Refresh the page
    updateHeaderCart();
    showMessage('Item removed from cart', 'success');
}

function moveToWishlist(productId) {
    // Get item from cart
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = cart.find(item => item.id === productId);
    
    if (!item) return;
    
    // Add to wishlist
    const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    const existsInWishlist = wishlist.some(wishItem => wishItem.id === productId);
    
    if (!existsInWishlist) {
        wishlist.push({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            category: item.category,
            addedAt: new Date().toISOString()
        });
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
    }
    
    // Remove from cart
    removeFromCart(productId);
    showMessage('Item moved to wishlist', 'success');
}

function clearCart() {
    localStorage.removeItem('cart');
    loadCartPage();
    updateHeaderCart();
    showMessage('Cart cleared', 'success');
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

// Initialize cart page functionality
document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelector('.cart-container')) {
        cartPageFunc();
    }
});