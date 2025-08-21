// Shopping Cart Management
export default function cartFunc() {
    // Initialize cart functionality
    initializeCart();
    
    // Event listeners
    addCartEventListeners();
    
    function initializeCart() {
        // Ensure cart exists in localStorage
        if (!localStorage.getItem('cart')) {
            localStorage.setItem('cart', JSON.stringify([]));
        }
        
        // Update cart count on page load
        updateCartDisplay();
        
        console.log('🛒 Cart functionality initialized');
    }
    
    function addCartEventListeners() {
        // Listen for cart updates from other components
        window.addEventListener('cartUpdated', updateCartDisplay);
        
        // Cart button click
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            cartBtn.addEventListener('click', function(e) {
                e.preventDefault();
                showCartModal();
            });
        }
        
        // Helper function to find parent element (replaces closest for compatibility)
        function findParent(element, selector) {
            if (!element) return null;
            
            let current = element;
            while (current && current !== document.body) {
                if (current.classList && selector.startsWith('.')) {
                    const className = selector.slice(1);
                    if (current.classList.contains(className)) {
                        return current;
                    }
                }
                current = current.parentElement;
            }
            return null;
        }

        // Handle add to cart buttons (delegated event listening)
        document.addEventListener('click', function(e) {
            const cartBtn = findParent(e.target, '.add-to-cart-btn');
            const quickViewModal = findParent(e.target, '.quick-view-modal');
            
            if (cartBtn && !quickViewModal) {
                // This is handled by product.js, but we can add additional cart logic here
                setTimeout(updateCartDisplay, 100);
            }
        });
    }
    
    function updateCartDisplay() {
        const cart = getCart();
        const cartCount = document.getElementById('cartCount');
        
        if (cartCount) {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCount.textContent = totalItems;
            
            if (totalItems > 0) {
                cartCount.style.display = 'flex';
            } else {
                cartCount.style.display = 'none';
            }
        }
    }
    
    function showCartModal() {
        const cart = getCart();
        const cartModalHTML = createCartModalHTML(cart);
        
        // Remove existing cart modal
        const existingModal = document.getElementById('cartModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Add new cart modal
        document.body.insertAdjacentHTML('beforeend', cartModalHTML);
        
        // Add event listeners to cart modal
        addCartModalEventListeners();
        
        // Add cart modal styles
        addCartModalStyles();
        
        // Show modal
        setTimeout(() => {
            const modal = document.getElementById('cartModal');
            if (modal) modal.classList.add('active');
        }, 10);
    }
    
    function createCartModalHTML(cart) {
        const subtotal = calculateSubtotal(cart);
        const shipping = calculateShipping(subtotal);
        const total = subtotal + shipping;
        
        return `
            <div class="modal-overlay" id="cartModal">
                <div class="modal-content cart-modal">
                    <div class="modal-header">
                        <h3>Shopping Cart (${cart.reduce((sum, item) => sum + item.quantity, 0)} items)</h3>
                        <button class="modal-close" onclick="closeCartModal()">
                            <i class="bi bi-x"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        ${cart.length === 0 ? createEmptyCartHTML() : createCartItemsHTML(cart)}
                        
                        ${cart.length > 0 ? `
                            <div class="cart-summary">
                                <div class="cart-summary-row">
                                    <span>Subtotal:</span>
                                    <span>$${subtotal.toFixed(2)}</span>
                                </div>
                                <div class="cart-summary-row">
                                    <span>Shipping:</span>
                                    <span>${shipping === 0 ? 'Free' : '$' + shipping.toFixed(2)}</span>
                                </div>
                                <div class="cart-summary-row total">
                                    <span>Total:</span>
                                    <span>$${total.toFixed(2)}</span>
                                </div>
                                <div class="cart-actions">
                                    <button class="btn btn-white" onclick="continueShoppingCart()">
                                        Continue Shopping
                                    </button>
                                    <button class="btn btn-primary" onclick="proceedToCheckout()">
                                        Proceed to Checkout
                                    </button>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }
    
    function createEmptyCartHTML() {
        return `
            <div class="cart-empty">
                <div class="cart-empty-icon">
                    <i class="bi bi-bag-x"></i>
                </div>
                <h4 class="cart-empty-title">Your cart is empty</h4>
                <p class="cart-empty-text">Add some beautiful handmade products to your cart to get started.</p>
                <button class="btn btn-primary" onclick="continueShoppingCart()">
                    Start Shopping
                </button>
            </div>
        `;
    }
    
    function createCartItemsHTML(cart) {
        return `
            <div class="cart-items">
                ${cart.map(item => createCartItemHTML(item)).join('')}
            </div>
        `;
    }
    
    function createCartItemHTML(item) {
        return `
            <div class="cart-item" data-item-id="${item.id}">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="cart-item-details">
                    <h4 class="cart-item-name">${item.name}</h4>
                    <p class="cart-item-category">${item.category}</p>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn decrease" onclick="updateCartItemQuantity('${item.id}', ${item.quantity - 1})">
                        <i class="bi bi-dash"></i>
                    </button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn increase" onclick="updateCartItemQuantity('${item.id}', ${item.quantity + 1})">
                        <i class="bi bi-plus"></i>
                    </button>
                </div>
                <div class="cart-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
                <button class="cart-item-remove" onclick="removeCartItem('${item.id}')" title="Remove item">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;
    }
    
    function addCartModalEventListeners() {
        // Close modal when clicking outside
        const modal = document.getElementById('cartModal');
        if (modal) {
            modal.addEventListener('click', function(e) {
                if (e.target === modal) {
                    closeCartModal();
                }
            });
        }
        
        // Close modal on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
                closeCartModal();
            }
        });
    }
    
    function addCartModalStyles() {
        if (document.querySelector('#cart-modal-styles')) return;
        
        const styles = document.createElement('style');
        styles.id = 'cart-modal-styles';
        styles.textContent = `
            .cart-modal {
                max-width: 600px;
                max-height: 80vh;
                overflow-y: auto;
            }
            
            .cart-items {
                max-height: 400px;
                overflow-y: auto;
                margin-bottom: 1.5rem;
            }
            
            .cart-item {
                display: grid;
                grid-template-columns: 80px 1fr auto auto auto;
                gap: 1rem;
                padding: 1rem;
                border-bottom: 1px solid var(--border-color);
                align-items: center;
            }
            
            .cart-item-image img {
                width: 80px;
                height: 80px;
                object-fit: cover;
                border-radius: 8px;
            }
            
            .cart-item-name {
                font-size: 1rem;
                font-weight: 600;
                margin-bottom: 0.5rem;
            }
            
            .cart-item-category {
                font-size: 0.875rem;
                color: var(--text-light);
                margin-bottom: 0.5rem;
            }
            
            .cart-item-price {
                font-weight: 600;
                color: var(--primary-color);
            }
            
            .cart-item-quantity {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                border: 1px solid var(--border-color);
                border-radius: 8px;
                padding: 0.25rem;
            }
            
            .quantity-btn {
                background: none;
                border: none;
                width: 30px;
                height: 30px;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                border-radius: 4px;
                transition: var(--transition);
            }
            
            .quantity-btn:hover {
                background-color: var(--primary-color);
                color: white;
            }
            
            .quantity-value {
                min-width: 30px;
                text-align: center;
                font-weight: 600;
            }
            
            .cart-item-total {
                font-weight: 600;
                color: var(--text-dark);
            }
            
            .cart-item-remove {
                background: none;
                border: none;
                color: var(--primary-color);
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 50%;
                transition: var(--transition);
            }
            
            .cart-item-remove:hover {
                background-color: var(--primary-color);
                color: white;
            }
            
            .cart-summary {
                padding: 1.5rem;
                background-color: #f8f9fa;
                border-radius: 8px;
                margin-top: 1rem;
            }
            
            .cart-summary-row {
                display: flex;
                justify-content: space-between;
                margin-bottom: 0.75rem;
                font-size: 0.875rem;
            }
            
            .cart-summary-row.total {
                font-size: 1.125rem;
                font-weight: 600;
                padding-top: 0.75rem;
                border-top: 1px solid var(--border-color);
                margin-bottom: 1.5rem;
            }
            
            .cart-actions {
                display: flex;
                gap: 1rem;
            }
            
            .cart-empty {
                text-align: center;
                padding: 3rem 1.5rem;
            }
            
            .cart-empty-icon {
                font-size: 4rem;
                color: var(--text-light);
                margin-bottom: 1.5rem;
            }
            
            .cart-empty-title {
                font-size: 1.5rem;
                font-weight: 600;
                color: var(--text-dark);
                margin-bottom: 1rem;
            }
            
            .cart-empty-text {
                color: var(--text-light);
                margin-bottom: 2rem;
                line-height: 1.6;
            }
            
            @media (max-width: 768px) {
                .cart-item {
                    grid-template-columns: 60px 1fr;
                    grid-template-rows: auto auto auto;
                    gap: 0.75rem;
                }
                
                .cart-item-image {
                    grid-row: span 3;
                }
                
                .cart-item-details {
                    grid-column: 2;
                }
                
                .cart-item-quantity,
                .cart-item-total,
                .cart-item-remove {
                    grid-column: 2;
                }
                
                .cart-actions {
                    flex-direction: column;
                }
                
                .cart-modal {
                    width: 95%;
                }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Utility functions
    function getCart() {
        return JSON.parse(localStorage.getItem('cart') || '[]');
    }
    
    function saveCart(cart) {
        localStorage.setItem('cart', JSON.stringify(cart));
        window.dispatchEvent(new Event('cartUpdated'));
    }
    
    function calculateSubtotal(cart) {
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }
    
    function calculateShipping(subtotal) {
        return subtotal >= 75 ? 0 : 9.99; // Free shipping over $75
    }
    
    // Global functions for cart modal
    window.closeCartModal = function() {
        const modal = document.getElementById('cartModal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => modal.remove(), 300);
        }
    };
    
    window.updateCartItemQuantity = function(itemId, newQuantity) {
        if (newQuantity < 1) {
            removeCartItem(itemId);
            return;
        }
        
        const cart = getCart();
        const item = cart.find(i => i.id === itemId);
        
        if (item) {
            item.quantity = newQuantity;
            saveCart(cart);
            
            // Update the display
            const quantityElement = document.querySelector(`[data-item-id="${itemId}"] .quantity-value`);
            const totalElement = document.querySelector(`[data-item-id="${itemId}"] .cart-item-total`);
            
            if (quantityElement) quantityElement.textContent = newQuantity;
            if (totalElement) totalElement.textContent = `$${(item.price * newQuantity).toFixed(2)}`;
            
            // Update cart summary
            updateCartSummary();
        }
    };
    
    window.removeCartItem = function(itemId) {
        const cart = getCart();
        const filteredCart = cart.filter(item => item.id !== itemId);
        saveCart(filteredCart);
        
        // Remove item from display
        const itemElement = document.querySelector(`[data-item-id="${itemId}"]`);
        if (itemElement) {
            itemElement.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                itemElement.remove();
                
                // If cart is now empty, update the modal
                if (filteredCart.length === 0) {
                    showCartModal();
                } else {
                    updateCartSummary();
                }
            }, 300);
        }
        
        // Show success message
        window.dispatchEvent(new CustomEvent('showMessage', {
            detail: { message: 'Item removed from cart', type: 'info' }
        }));
    };
    
    window.continueShoppingCart = function() {
        closeCartModal();
    };
    
    window.proceedToCheckout = function() {
        // Redirect to checkout page or show checkout modal
        window.location.href = 'checkout.html';
    };
    
    function updateCartSummary() {
        const cart = getCart();
        const subtotal = calculateSubtotal(cart);
        const shipping = calculateShipping(subtotal);
        const total = subtotal + shipping;
        
        // Update summary values
        const summaryRows = document.querySelectorAll('.cart-summary-row');
        if (summaryRows.length >= 3) {
            summaryRows[0].querySelector('span:last-child').textContent = `$${subtotal.toFixed(2)}`;
            summaryRows[1].querySelector('span:last-child').textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
            summaryRows[2].querySelector('span:last-child').textContent = `$${total.toFixed(2)}`;
        }
        
        // Update cart count in header
        const headerTitle = document.querySelector('.cart-modal .modal-header h3');
        if (headerTitle) {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            headerTitle.textContent = `Shopping Cart (${totalItems} items)`;
        }
    }
    
    // Add slide out animation
    const slideOutStyles = document.createElement('style');
    slideOutStyles.textContent = `
        @keyframes slideOut {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(-100%);
            }
        }
    `;
    document.head.appendChild(slideOutStyles);
    
    // Return public API
    return {
        getCart,
        updateCartDisplay,
        showCartModal,
        addToCart: function(productId, quantity = 1) {
            // Add item to cart programmatically
            const products = JSON.parse(localStorage.getItem('products') || '[]');
            const product = products.find(p => p.id === productId);
            
            if (!product) return false;
            
            const cart = getCart();
            const existingItem = cart.find(item => item.id === productId);
            
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.images[0],
                    category: product.category,
                    quantity: quantity
                });
            }
            
            saveCart(cart);
            return true;
        },
        removeFromCart: function(productId) {
            const cart = getCart();
            const filteredCart = cart.filter(item => item.id !== productId);
            saveCart(filteredCart);
        },
        clearCart: function() {
            saveCart([]);
        },
        getCartTotal: function() {
            const cart = getCart();
            return calculateSubtotal(cart);
        }
    };
}

