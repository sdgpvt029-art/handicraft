// Hero Slider Functionality
export default function sliderFunc() {
    const slider = document.getElementById('heroSlider');
    const slides = document.querySelectorAll('.hero-slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dots = document.querySelectorAll('.dot');
    
    if (!slider || slides.length === 0) {
        console.warn('Hero slider elements not found');
        return;
    }
    
    let currentSlide = 0;
    let slideInterval;
    let isTransitioning = false;
    
    // Initialize slider
    init();
    
    function init() {
        // Show first slide
        showSlide(0);
        
        // Start autoplay
        startAutoplay();
        
        // Add event listeners
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (!isTransitioning) {
                    previousSlide();
                }
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (!isTransitioning) {
                    nextSlide();
                }
            });
        }
        
        // Dot navigation
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                if (!isTransitioning) {
                    goToSlide(index);
                }
            });
        });
        
        // Pause on hover
        slider.addEventListener('mouseenter', pauseAutoplay);
        slider.addEventListener('mouseleave', startAutoplay);
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' && !isTransitioning) {
                previousSlide();
            } else if (e.key === 'ArrowRight' && !isTransitioning) {
                nextSlide();
            }
        });
        
        // Touch/swipe support
        addTouchSupport();
        
        // Pause autoplay when tab is not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                pauseAutoplay();
            } else {
                startAutoplay();
            }
        });
    }
    
    function showSlide(index) {
        if (index < 0 || index >= slides.length) return;
        
        isTransitioning = true;
        
        // Remove active class from all slides and dots
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        // Add active class to current slide and dot
        slides[index].classList.add('active');
        if (dots[index]) {
            dots[index].classList.add('active');
        }
        
        // Update current slide index
        currentSlide = index;
        
        // Add slide transition classes for different effects
        const slideEffect = getSlideEffect();
        slides[index].classList.add(slideEffect);
        
        // Remove transition class after animation
        setTimeout(() => {
            slides[index].classList.remove(slideEffect);
            isTransitioning = false;
        }, 800);
        
        // Trigger content animations
        animateSlideContent(slides[index]);
    }
    
    function getSlideEffect() {
        const effects = ['fade-in', 'slide-in-right', 'slide-in-left'];
        return effects[Math.floor(Math.random() * effects.length)];
    }
    
    function animateSlideContent(slide) {
        const title = slide.querySelector('.hero-title');
        const text = slide.querySelector('.hero-text');
        const button = slide.querySelector('.btn');
        
        // Reset animations
        [title, text, button].forEach(el => {
            if (el) {
                el.style.animation = 'none';
                el.offsetHeight; // Trigger reflow
            }
        });
        
        // Apply animations with delays
        setTimeout(() => {
            if (title) title.style.animation = 'slideInFromLeft 1s ease-out';
        }, 100);
        
        setTimeout(() => {
            if (text) text.style.animation = 'slideInFromRight 1s ease-out';
        }, 400);
        
        setTimeout(() => {
            if (button) button.style.animation = 'fadeIn 1s ease-out';
        }, 700);
    }
    
    function nextSlide() {
        const next = (currentSlide + 1) % slides.length;
        goToSlide(next);
    }
    
    function previousSlide() {
        const prev = (currentSlide - 1 + slides.length) % slides.length;
        goToSlide(prev);
    }
    
    function goToSlide(index) {
        if (index === currentSlide) return;
        
        pauseAutoplay();
        showSlide(index);
        startAutoplay();
    }
    
    function startAutoplay() {
        pauseAutoplay();
        slideInterval = setInterval(nextSlide, 5000); // 5 seconds
    }
    
    function pauseAutoplay() {
        if (slideInterval) {
            clearInterval(slideInterval);
            slideInterval = null;
        }
    }
    
    function addTouchSupport() {
        let startX = 0;
        let endX = 0;
        let startY = 0;
        let endY = 0;
        
        slider.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: true });
        
        slider.addEventListener('touchmove', (e) => {
            // Prevent scrolling while swiping horizontally
            const moveX = e.touches[0].clientX - startX;
            const moveY = e.touches[0].clientY - startY;
            
            if (Math.abs(moveX) > Math.abs(moveY)) {
                e.preventDefault();
            }
        });
        
        slider.addEventListener('touchend', (e) => {
            endX = e.changedTouches[0].clientX;
            endY = e.changedTouches[0].clientY;
            handleSwipe();
        }, { passive: true });
        
        function handleSwipe() {
            const deltaX = startX - endX;
            const deltaY = startY - endY;
            const minSwipeDistance = 50;
            
            // Only handle horizontal swipes
            if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > minSwipeDistance) {
                if (deltaX > 0) {
                    nextSlide(); // Swipe left - next slide
                } else {
                    previousSlide(); // Swipe right - previous slide
                }
            }
        }
    }
    
    // Progress indicator (optional)
    function createProgressIndicator() {
        const progressEl = document.createElement('div');
        progressEl.className = 'slider-progress';
        slider.appendChild(progressEl);
        
        function updateProgress() {
            progressEl.classList.remove('active');
            progressEl.classList.add('reset');
            
            setTimeout(() => {
                progressEl.classList.remove('reset');
                progressEl.classList.add('active');
            }, 100);
        }
        
        // Update progress on slide change
        slider.addEventListener('slideChanged', updateProgress);
        updateProgress();
    }
    
    // Accessibility improvements
    function addAccessibilityFeatures() {
        // Add ARIA labels
        slider.setAttribute('aria-label', 'Hero image carousel');
        slider.setAttribute('aria-live', 'polite');
        
        slides.forEach((slide, index) => {
            slide.setAttribute('aria-hidden', index !== currentSlide);
            slide.setAttribute('role', 'tabpanel');
            slide.setAttribute('aria-label', `Slide ${index + 1} of ${slides.length}`);
        });
        
        dots.forEach((dot, index) => {
            dot.setAttribute('role', 'tab');
            dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
            dot.setAttribute('aria-selected', index === currentSlide);
        });
        
        // Update aria attributes on slide change
        const originalShowSlide = showSlide;
        showSlide = function(index) {
            originalShowSlide.call(this, index);
            
            slides.forEach((slide, i) => {
                slide.setAttribute('aria-hidden', i !== index);
            });
            
            dots.forEach((dot, i) => {
                dot.setAttribute('aria-selected', i === index);
            });
        };
    }
    
    // Initialize additional features
    addAccessibilityFeatures();
    // createProgressIndicator(); // Uncomment if you want progress indicator
    
    // Custom event for slide changes
    function dispatchSlideChangeEvent() {
        const event = new CustomEvent('slideChanged', {
            detail: { currentSlide, totalSlides: slides.length }
        });
        slider.dispatchEvent(event);
    }
    
    // Override showSlide to dispatch event
    const originalShowSlide = showSlide;
    showSlide = function(index) {
        originalShowSlide(index);
        dispatchSlideChangeEvent();
    };
    
    console.log('✅ Hero slider initialized with', slides.length, 'slides');
    
    // Return public API
    return {
        next: nextSlide,
        previous: previousSlide,
        goTo: goToSlide,
        play: startAutoplay,
        pause: pauseAutoplay,
        getCurrentSlide: () => currentSlide
    };
}

