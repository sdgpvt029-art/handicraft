// Glide.js Carousel Integration
export default function glideFunc() {
    // Wait for Glide to be available
    if (typeof Glide === 'undefined') {
        console.error('Glide.js library not loaded');
        return;
    }
    
    // Initialize products carousel
    initializeProductsCarousel();
    
    // Initialize any other carousels
    initializeOtherCarousels();
    
    console.log('🎠 Glide.js functionality initialized');
    
    function initializeProductsCarousel() {
        const productsCarousel = document.getElementById('productsCarousel');
        
        if (!productsCarousel) {
            console.warn('Products carousel element not found');
            return;
        }
        
        // Wait for products to be loaded
        setTimeout(() => {
            const productSlides = productsCarousel.querySelectorAll('.glide__slides .glide__slide');
            
            if (productSlides.length === 0) {
                console.warn('No product slides found');
                return;
            }
            
            // Configure Glide options based on screen size
            const glideOptions = {
                type: 'carousel',
                startAt: 0,
                perView: 4,
                gap: 20,
                autoplay: 4000,
                hoverpause: true,
                animationDuration: 600,
                animationTimingFunc: 'ease-in-out',
                breakpoints: {
                    1200: {
                        perView: 3,
                        gap: 15
                    },
                    768: {
                        perView: 2,
                        gap: 15,
                        autoplay: 5000
                    },
                    480: {
                        perView: 1,
                        gap: 10,
                        autoplay: 6000
                    }
                }
            };
            
            // Initialize Glide
            const productsGlide = new Glide(productsCarousel, glideOptions);
            
            // Add event listeners
            addGlideEventListeners(productsGlide, 'products');
            
            // Mount the carousel
            productsGlide.mount();
            
            // Store instance globally for external access
            window.productsGlide = productsGlide;
            
            console.log('✅ Products carousel initialized with', productSlides.length, 'slides');
            
        }, 500); // Wait for products to render
    }
    
    function initializeOtherCarousels() {
        // Initialize testimonials carousel if exists
        initializeTestimonialsCarousel();
        
        // Initialize brands carousel if exists
        initializeBrandsCarousel();
        
        // Initialize related products carousel if exists
        initializeRelatedProductsCarousel();
    }
    
    function initializeTestimonialsCarousel() {
        const testimonialsCarousel = document.getElementById('testimonialsCarousel');
        
        if (!testimonialsCarousel) return;
        
        const glideOptions = {
            type: 'carousel',
            startAt: 0,
            perView: 1,
            gap: 0,
            autoplay: 5000,
            hoverpause: true,
            animationDuration: 800,
            animationTimingFunc: 'ease-in-out'
        };
        
        const testimonialsGlide = new Glide(testimonialsCarousel, glideOptions);
        addGlideEventListeners(testimonialsGlide, 'testimonials');
        testimonialsGlide.mount();
        
        window.testimonialsGlide = testimonialsGlide;
    }
    
    function initializeBrandsCarousel() {
        const brandsCarousel = document.getElementById('brandsCarousel');
        
        if (!brandsCarousel) return;
        
        const glideOptions = {
            type: 'carousel',
            startAt: 0,
            perView: 6,
            gap: 30,
            autoplay: 3000,
            hoverpause: true,
            animationDuration: 500,
            breakpoints: {
                1200: { perView: 5 },
                768: { perView: 4 },
                480: { perView: 3 }
            }
        };
        
        const brandsGlide = new Glide(brandsCarousel, glideOptions);
        addGlideEventListeners(brandsGlide, 'brands');
        brandsGlide.mount();
        
        window.brandsGlide = brandsGlide;
    }
    
    function initializeRelatedProductsCarousel() {
        const relatedCarousel = document.getElementById('relatedProductsCarousel');
        
        if (!relatedCarousel) return;
        
        const glideOptions = {
            type: 'carousel',
            startAt: 0,
            perView: 4,
            gap: 20,
            animationDuration: 600,
            breakpoints: {
                1200: { perView: 3 },
                768: { perView: 2 },
                480: { perView: 1 }
            }
        };
        
        const relatedGlide = new Glide(relatedCarousel, glideOptions);
        addGlideEventListeners(relatedGlide, 'related');
        relatedGlide.mount();
        
        window.relatedGlide = relatedGlide;
    }
    
    function addGlideEventListeners(glideInstance, carouselName) {
        // Before slide change
        glideInstance.on('run.before', (direction) => {
            console.log(`${carouselName} carousel moving:`, direction);
            
            // Add transition classes
            const slides = glideInstance.selector.querySelectorAll('.glide__slide');
            slides.forEach(slide => {
                slide.classList.add('transitioning');
            });
        });
        
        // After slide change
        glideInstance.on('run.after', () => {
            // Remove transition classes
            const slides = glideInstance.selector.querySelectorAll('.glide__slide');
            slides.forEach(slide => {
                slide.classList.remove('transitioning');
            });
            
            // Trigger slide change event
            const event = new CustomEvent('glideSlideChange', {
                detail: {
                    carousel: carouselName,
                    index: glideInstance.index,
                    instance: glideInstance
                }
            });
            document.dispatchEvent(event);
        });
        
        // On mount
        glideInstance.on('mount.after', () => {
            console.log(`${carouselName} carousel mounted successfully`);
            
            // Add accessibility attributes
            addAccessibilityAttributes(glideInstance, carouselName);
            
            // Add touch/swipe indicators for mobile
            if (window.innerWidth <= 768) {
                addSwipeIndicators(glideInstance);
            }
        });
        
        // Handle resize
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (glideInstance) {
                    glideInstance.update();
                }
            }, 250);
        });
        
        // Pause on focus (accessibility)
        const carousel = glideInstance.selector;
        carousel.addEventListener('focusin', () => {
            if (glideInstance.settings.autoplay) {
                glideInstance.pause();
            }
        });
        
        carousel.addEventListener('focusout', () => {
            if (glideInstance.settings.autoplay) {
                glideInstance.play();
            }
        });
        
        // Keyboard navigation
        carousel.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                glideInstance.go('<');
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                glideInstance.go('>');
            }
        });
    }
    
    function addAccessibilityAttributes(glideInstance, carouselName) {
        const carousel = glideInstance.selector;
        const track = carousel.querySelector('.glide__track');
        const slides = carousel.querySelectorAll('.glide__slide');
        const arrows = carousel.querySelectorAll('[data-glide-dir]');
        
        // Set ARIA attributes on carousel
        carousel.setAttribute('role', 'region');
        carousel.setAttribute('aria-label', `${carouselName} carousel`);
        
        // Set attributes on track
        if (track) {
            track.setAttribute('aria-live', 'polite');
            track.setAttribute('aria-atomic', 'false');
        }
        
        // Set attributes on slides
        slides.forEach((slide, index) => {
            slide.setAttribute('role', 'group');
            slide.setAttribute('aria-roledescription', 'slide');
            slide.setAttribute('aria-label', `${index + 1} of ${slides.length}`);
        });
        
        // Set attributes on arrows
        arrows.forEach(arrow => {
            const direction = arrow.getAttribute('data-glide-dir');
            arrow.setAttribute('role', 'button');
            arrow.setAttribute('aria-label', direction === '<' ? 'Previous slide' : 'Next slide');
        });
    }
    
    function addSwipeIndicators(glideInstance) {
        const carousel = glideInstance.selector;
        
        // Create swipe indicator
        const swipeIndicator = document.createElement('div');
        swipeIndicator.className = 'swipe-indicator';
        swipeIndicator.innerHTML = `
            <div class="swipe-dots">
                <div class="swipe-dot"></div>
                <div class="swipe-dot"></div>
                <div class="swipe-dot"></div>
            </div>
            <span class="swipe-text">Swipe to navigate</span>
        `;
        
        carousel.appendChild(swipeIndicator);
        
        // Hide indicator after first interaction
        let hasInteracted = false;
        const hideIndicator = () => {
            if (!hasInteracted) {
                hasInteracted = true;
                swipeIndicator.style.opacity = '0';
                setTimeout(() => swipeIndicator.remove(), 300);
            }
        };
        
        carousel.addEventListener('touchstart', hideIndicator, { once: true });
        carousel.addEventListener('click', hideIndicator, { once: true });
        
        // Auto-hide after 5 seconds
        setTimeout(hideIndicator, 5000);
    }
    
    // Custom Glide extensions
    function createGlideExtensions() {
        // Lazy loading extension
        const LazyLoad = {
            mount() {
                this.loadVisibleImages();
            },
            
            loadVisibleImages() {
                const visibleSlides = this.getVisibleSlides();
                visibleSlides.forEach(slide => {
                    const lazyImages = slide.querySelectorAll('img[data-src]');
                    lazyImages.forEach(img => {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    });
                });
            },
            
            getVisibleSlides() {
                const perView = this.settings.perView;
                const currentIndex = this.index;
                const slides = this.selector.querySelectorAll('.glide__slide');
                
                const visibleSlides = [];
                for (let i = 0; i < perView; i++) {
                    const slideIndex = (currentIndex + i) % slides.length;
                    if (slides[slideIndex]) {
                        visibleSlides.push(slides[slideIndex]);
                    }
                }
                return visibleSlides;
            }
        };
        
        // Progressive loading extension
        const ProgressiveLoad = {
            mount() {
                this.preloadNext();
            },
            
            preloadNext() {
                const nextSlides = this.getNextSlides(2); // Preload 2 slides ahead
                nextSlides.forEach(slide => {
                    const images = slide.querySelectorAll('img[data-src]');
                    images.forEach(img => {
                        const preloadImg = new Image();
                        preloadImg.onload = () => {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        };
                        preloadImg.src = img.dataset.src;
                    });
                });
            },
            
            getNextSlides(count) {
                const slides = this.selector.querySelectorAll('.glide__slide');
                const nextSlides = [];
                
                for (let i = 1; i <= count; i++) {
                    const nextIndex = (this.index + i) % slides.length;
                    if (slides[nextIndex]) {
                        nextSlides.push(slides[nextIndex]);
                    }
                }
                return nextSlides;
            }
        };
        
        return { LazyLoad, ProgressiveLoad };
    }
    
    // Utility functions for external use
    function pauseAllCarousels() {
        ['productsGlide', 'testimonialsGlide', 'brandsGlide', 'relatedGlide'].forEach(carouselName => {
            const carousel = window[carouselName];
            if (carousel && typeof carousel.pause === 'function') {
                carousel.pause();
            }
        });
    }
    
    function playAllCarousels() {
        ['productsGlide', 'testimonialsGlide', 'brandsGlide', 'relatedGlide'].forEach(carouselName => {
            const carousel = window[carouselName];
            if (carousel && typeof carousel.play === 'function') {
                carousel.play();
            }
        });
    }
    
    function destroyAllCarousels() {
        ['productsGlide', 'testimonialsGlide', 'brandsGlide', 'relatedGlide'].forEach(carouselName => {
            const carousel = window[carouselName];
            if (carousel && typeof carousel.destroy === 'function') {
                carousel.destroy();
                window[carouselName] = null;
            }
        });
    }
    
    // Page visibility API integration
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            pauseAllCarousels();
        } else {
            playAllCarousels();
        }
    });
    
    // Add custom styles for transitions and indicators
    const glideStyles = document.createElement('style');
    glideStyles.id = 'glide-custom-styles';
    glideStyles.textContent = `
        .glide__slide.transitioning {
            transition: transform 0.6s ease-in-out;
        }
        
        .swipe-indicator {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.7);
            color: white;
            padding: 10px 15px;
            border-radius: 20px;
            font-size: 0.8rem;
            z-index: 10;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: opacity 0.3s ease;
            pointer-events: none;
        }
        
        .swipe-dots {
            display: flex;
            gap: 4px;
        }
        
        .swipe-dot {
            width: 6px;
            height: 6px;
            background: white;
            border-radius: 50%;
            animation: pulse 1.5s ease-in-out infinite;
        }
        
        .swipe-dot:nth-child(2) {
            animation-delay: 0.3s;
        }
        
        .swipe-dot:nth-child(3) {
            animation-delay: 0.6s;
        }
        
        .glide__arrow:focus {
            outline: 2px solid var(--primary-color);
            outline-offset: 2px;
        }
        
        .glide__slide:focus-within {
            outline: 2px solid var(--primary-color);
            outline-offset: 2px;
        }
        
        @media (max-width: 768px) {
            .glide__arrows {
                display: none;
            }
        }
        
        @keyframes pulse {
            0%, 100% { opacity: 0.4; }
            50% { opacity: 1; }
        }
    `;
    
    if (!document.querySelector('#glide-custom-styles')) {
        document.head.appendChild(glideStyles);
    }
    
    // Export utility functions
    window.glideUtils = {
        pauseAllCarousels,
        playAllCarousels,
        destroyAllCarousels,
        createGlideExtensions
    };
    
    // Return public API
    return {
        pauseAll: pauseAllCarousels,
        playAll: playAllCarousels,
        destroyAll: destroyAllCarousels,
        extensions: createGlideExtensions()
    };
}

