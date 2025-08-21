// Authentication functionality
export default function authFunc() {
    initAuthTabs();
    initAuthForms();
    console.log('🔐 Authentication functionality initialized');
}

function initAuthTabs() {
    const authTabs = document.querySelectorAll('.auth-tab');
    const formContainers = document.querySelectorAll('.auth-form-container');
    const switchButtons = document.querySelectorAll('.switch-form');

    // Tab switching
    authTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            switchToTab(targetTab);
        });
    });

    // Form switching buttons
    switchButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const targetTab = this.dataset.target;
            switchToTab(targetTab);
        });
    });

    function switchToTab(tabName) {
        // Update tab states
        authTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        // Update form visibility
        formContainers.forEach(container => {
            const isTarget = container.id === `${tabName}Form`;
            container.classList.toggle('active', isTarget);
        });
    }
}

function initAuthForms() {
    const loginForm = document.getElementById('loginFormElement');
    const signupForm = document.getElementById('signupFormElement');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    // Social login buttons
    const socialButtons = document.querySelectorAll('.btn-social');
    socialButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const provider = this.classList.contains('btn-google') ? 'Google' : 'Facebook';
            showMessage(`${provider} login is not available in demo mode`, 'info');
        });
    });
}

function handleLogin(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const email = formData.get('email');
    const password = formData.get('password');
    const remember = formData.get('remember');

    // Validate form
    if (!validateEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    if (!password || password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }

    // Show loading state
    form.classList.add('loading');

    // Simulate login process
    setTimeout(() => {
        // In a real application, you would send this data to your server
        console.log('Login attempt:', { email, password, remember });

        // Simulate successful login
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userEmail', email);

        if (remember) {
            localStorage.setItem('rememberUser', 'true');
        }

        showMessage('Login successful! Redirecting...', 'success');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);

    }, 2000);
}

function handleSignup(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    const terms = formData.get('terms');

    // Validate form
    if (!name || name.length < 2) {
        showMessage('Please enter your full name', 'error');
        return;
    }

    if (!validateEmail(email)) {
        showMessage('Please enter a valid email address', 'error');
        return;
    }

    if (!password || password.length < 6) {
        showMessage('Password must be at least 6 characters long', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }

    if (!terms) {
        showMessage('Please accept the Terms of Service', 'error');
        return;
    }

    // Show loading state
    form.classList.add('loading');

    // Simulate signup process
    setTimeout(() => {
        // In a real application, you would send this data to your server
        console.log('Signup attempt:', { name, email, password });

        // Simulate successful signup
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userEmail', email);
        localStorage.setItem('userName', name);

        showMessage('Account created successfully! Redirecting...', 'success');

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);

    }, 2000);
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showMessage(message, type) {
    // Dispatch custom event for message display
    const event = new CustomEvent('showMessage', {
        detail: { message, type }
    });
    window.dispatchEvent(event);
}

// Auto-initialize if on auth page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('login.html') || window.location.pathname.includes('signup.html')) {
        authFunc();
    }
});

// Export for module usage
export { authFunc };