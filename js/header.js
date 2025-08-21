// Header Functionality
export default function headerFunc() {
    // Mobile menu elements
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuClose = document.getElementById('mobileMenuClose');
    const cartCount = document.getElementById('cartCount');

    // Initialize cart count display
    updateCartCount();

    // Mobile menu toggle functionality
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    // Close mobile menu
    if (mobileMenuClose) {
        mobileMenuClose.addEventListener('click', function() {
            closeMobileMenu();
        });
    }

    // Close mobile menu when clicking outside
    if (mobileMenu) {
        mobileMenu.addEventListener('click', function(e) {
            if (e.target === mobileMenu) {
                closeMobileMenu();
            }
        });
    }

    // Close mobile menu on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // Mobile menu navigation links
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            closeMobileMenu();
        });
    });

    // Header scroll behavior
    let lastScrollTop = 0;
    const header = document.querySelector('.header');

    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // Add shadow when scrolling
        if (scrollTop > 10) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Hide/show header on scroll (optional)
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }

        lastScrollTop = scrollTop;
    });

    // Search button functionality
    const searchBtn = document.getElementById('searchBtn');
    const searchModal = document.getElementById('searchModal');

    if (searchBtn && searchModal) {
        searchBtn.addEventListener('click', function() {
            searchModal.classList.add('active');
            const searchInput = searchModal.querySelector('#searchInput');
            if (searchInput) {
                setTimeout(() => searchInput.focus(), 100);
            }
        });
    }

    // Navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        const linkPage = href.split('/').pop();
        
        if (linkPage === currentPage || 
            (currentPage === '' && linkPage === 'index.html') ||
            (currentPage === 'index.html' && linkPage === 'index.html')) {
            link.classList.add('active');
        }
    });

    // Smooth scroll for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Header search bar (for desktop)
    const headerSearch = document.querySelector('.header-search input');
    if (headerSearch) {
        headerSearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const query = this.value.trim();
                if (query) {
                    performSearch(query);
                }
            }
        });
    }

    // Account button functionality
    const accountBtn = document.querySelector('.header-action[aria-label="Account"]');
    if (accountBtn) {
        accountBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'login.html';
        });
    }

    // Wishlist button functionality
    const wishlistBtn = document.getElementById('wishlistBtn');
    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'wishlist.html';
        });
    }

    // Cart button functionality
    const cartBtn = document.getElementById('cartBtn');
    if (cartBtn) {
        cartBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'cart.html';
        });
    }

    // Cart button functionality (duplicate, removed)
    // const cartBtn = document.getElementById('cartBtn');
    // if (cartBtn) {
    //     cartBtn.addEventListener('click', function() {
    //         window.location.href = 'cart.html';
    //     });
    // }

    // Wishlist button (duplicate, removed)
    // const wishlistBtn = document.getElementById('wishlistBtn');
    // if (wishlistBtn) {
    //     wishlistBtn.addEventListener('click', function() {
    //         window.location.href = 'wishlist.html';
    //         console.log('Wishlist button clicked');
    //     });
    // }

    // Functions
    function closeMobileMenu() {
        if (mobileMenu) {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        if (cartCount) {
            cartCount.textContent = cart.length;

            // Add pulse animation when count changes
            if (cart.length > 0) {
                cartCount.style.display = 'flex';
                cartCount.classList.add('pulse');
                setTimeout(() => cartCount.classList.remove('pulse'), 600);
            } else {
                cartCount.style.display = 'none';
            }
        }
    }

    function performSearch(query) {
        // Open search modal and perform search
        if (searchModal) {
            searchModal.classList.add('active');
            const searchInput = searchModal.querySelector('#searchInput');
            if (searchInput) {
                searchInput.value = query;
                searchInput.dispatchEvent(new Event('input', { bubbles: true }));
            }
        }
    }

    // Listen for cart updates from other components
    window.addEventListener('cartUpdated', updateCartCount);

    // Add CSS for scrolled state if not exists
    const scrolledStyles = document.createElement('style');
    scrolledStyles.textContent = `
        .header.scrolled {
            box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
        }

        .header {
            transition: transform 0.3s ease;
        }

        .cart-count.pulse {
            animation: pulseCart 0.6s ease-out;
        }

        @keyframes pulseCart {
            0% { transform: scale(1); }
            50% { transform: scale(1.3); }
            100% { transform: scale(1); }
        }
    `;

    if (!document.querySelector('#header-scroll-styles')) {
        scrolledStyles.id = 'header-scroll-styles';
        document.head.appendChild(scrolledStyles);
    }

    console.log('✅ Header functionality initialized');
}