/**
 * ABC Group E-Commerce Website
 * Main JavaScript File
 * Author: MadZoo Digital
 * Description: Cart management, form validation, and UI interactions
 */

// ========================================
// GLOBAL STATE & INITIALIZATION
// ========================================

// Initialize cart from localStorage or create empty cart
let cart = JSON.parse(localStorage.getItem('abcGroupCart')) || [];

// Update cart badge on page load
document.addEventListener('DOMContentLoaded', function () {
    updateCartBadge();

    // Initialize page-specific functionality
    const currentPage = window.location.pathname;

    if (currentPage.includes('cart.html')) {
        displayCart();
    }

    if (currentPage.includes('contact.html')) {
        initContactForm();
    }

    if (currentPage.includes('login.html')) {
        initLoginForm();
    }

    // Mobile menu toggle
    initMobileMenu();
});

// ========================================
// MOBILE MENU FUNCTIONALITY
// ========================================

function initMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    const navbarLinks = document.querySelector('.navbar-links');

    if (mobileToggle && navbarLinks) {
        mobileToggle.addEventListener('click', function () {
            navbarLinks.classList.toggle('active');
        });
    }
}

// ========================================
// CART MANAGEMENT FUNCTIONS
// ========================================

/**
 * Add product to cart
 * @param {number} productId - Unique product identifier
 * @param {string} productName - Product name
 * @param {number} productPrice - Product price
 * @param {string} productImage - Product image URL
 */
function addToCart(productId, productName, productPrice, productImage) {
    // Check if product already exists in cart
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        // Increase quantity if product exists
        existingItem.quantity += 1;
    } else {
        // Add new product to cart
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1
        });
    }

    // Save to localStorage
    saveCart();

    // Update UI
    updateCartBadge();

    // Show confirmation message
    showNotification(`${productName} added to cart!`, 'success');
}

/**
 * Remove product from cart
 * @param {number} productId - Product ID to remove
 */
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartBadge();
    displayCart();
    showNotification('Product removed from cart', 'info');
}

/**
 * Update product quantity in cart
 * @param {number} productId - Product ID
 * @param {number} newQuantity - New quantity value
 */
function updateQuantity(productId, newQuantity) {
    const item = cart.find(item => item.id === productId);

    if (item) {
        if (newQuantity <= 0) {
            removeFromCart(productId);
        } else {
            item.quantity = newQuantity;
            saveCart();
            displayCart();
        }
    }
}

/**
 * Calculate total cart price
 * @returns {number} Total price
 */
function calculateTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Save cart to localStorage
 */
function saveCart() {
    localStorage.setItem('abcGroupCart', JSON.stringify(cart));
}

/**
 * Update cart badge count
 */
function updateCartBadge() {
    const cartBadge = document.querySelector('.cart-badge');
    if (cartBadge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadge.textContent = totalItems;

        // Hide badge if cart is empty
        if (totalItems === 0) {
            cartBadge.style.display = 'none';
        } else {
            cartBadge.style.display = 'block';
        }
    }
}

/**
 * Display cart items on cart page
 */
function displayCart() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const emptyCartMessage = document.getElementById('empty-cart');
    const cartTable = document.querySelector('.cart-table');

    if (!cartItemsContainer) return;

    // Clear existing items
    cartItemsContainer.innerHTML = '';

    // Check if cart is empty
    if (cart.length === 0) {
        if (emptyCartMessage) emptyCartMessage.style.display = 'block';
        if (cartTable) cartTable.style.display = 'none';
        if (cartTotalElement) cartTotalElement.textContent = '$0.00';
        return;
    }

    // Hide empty cart message
    if (emptyCartMessage) emptyCartMessage.style.display = 'none';
    if (cartTable) cartTable.style.display = 'block';

    // Render cart items
    cart.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            </td>
            <td>
                <div class="cart-item-name">${item.name}</div>
            </td>
            <td>$${item.price.toFixed(2)}</td>
            <td>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
            </td>
            <td>$${(item.price * item.quantity).toFixed(2)}</td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="removeFromCart(${item.id})">Remove</button>
            </td>
        `;
        cartItemsContainer.appendChild(row);
    });

    // Update total
    const total = calculateTotal();
    if (cartTotalElement) {
        cartTotalElement.textContent = `$${total.toFixed(2)}`;
    }
}

// ========================================
// FORM VALIDATION - CONTACT FORM
// ========================================

function initContactForm() {
    const contactForm = document.getElementById('contact-form');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Clear previous errors
            clearErrors();

            // Get form values
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const subject = document.getElementById('contact-subject').value.trim();
            const message = document.getElementById('contact-message').value.trim();

            let isValid = true;

            // Validate name
            if (name === '') {
                showError('contact-name', 'Name is required');
                isValid = false;
            } else if (name.length < 2) {
                showError('contact-name', 'Name must be at least 2 characters');
                isValid = false;
            }

            // Validate email
            if (email === '') {
                showError('contact-email', 'Email is required');
                isValid = false;
            } else if (!isValidEmail(email)) {
                showError('contact-email', 'Please enter a valid email address');
                isValid = false;
            }

            // Validate subject
            if (subject === '') {
                showError('contact-subject', 'Subject is required');
                isValid = false;
            }

            // Validate message
            if (message === '') {
                showError('contact-message', 'Message is required');
                isValid = false;
            } else if (message.length < 10) {
                showError('contact-message', 'Message must be at least 10 characters');
                isValid = false;
            }

            // Submit form if valid
            if (isValid) {
                showSuccess('Thank you! Your message has been sent successfully. We will get back to you soon.');
                contactForm.reset();
            }
        });
    }
}

// ========================================
// FORM VALIDATION - LOGIN FORM
// ========================================

function initLoginForm() {
    const loginForm = document.getElementById('login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Clear previous errors
            clearErrors();

            // Get form values
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value.trim();

            let isValid = true;

            // Validate email
            if (email === '') {
                showError('login-email', 'Email is required');
                isValid = false;
            } else if (!isValidEmail(email)) {
                showError('login-email', 'Please enter a valid email address');
                isValid = false;
            }

            // Validate password
            if (password === '') {
                showError('login-password', 'Password is required');
                isValid = false;
            } else if (password.length < 6) {
                showError('login-password', 'Password must be at least 6 characters');
                isValid = false;
            }

            // "Login" if valid (simulated)
            if (isValid) {
                showSuccess('Login successful! Welcome back.');
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }
        });
    }
}

// ========================================
// VALIDATION HELPER FUNCTIONS
// ========================================

/**
 * Validate email format
 * @param {string} email - Email address to validate
 * @returns {boolean} True if valid
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Show error message for form field
 * @param {string} fieldId - Form field ID
 * @param {string} message - Error message
 */
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorElement = document.getElementById(`${fieldId}-error`);

    if (field) {
        field.classList.add('error');
    }

    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

/**
 * Show success message
 * @param {string} message - Success message
 */
function showSuccess(message) {
    const successElement = document.querySelector('.form-success');

    if (successElement) {
        successElement.textContent = message;
        successElement.classList.add('show');

        // Scroll to success message
        successElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

/**
 * Clear all form errors
 */
function clearErrors() {
    // Remove error class from all inputs
    const errorInputs = document.querySelectorAll('.form-input.error, .form-textarea.error');
    errorInputs.forEach(input => input.classList.remove('error'));

    // Hide all error messages
    const errorMessages = document.querySelectorAll('.form-error');
    errorMessages.forEach(msg => msg.classList.remove('show'));

    // Hide success message
    const successMessage = document.querySelector('.form-success');
    if (successMessage) {
        successMessage.classList.remove('show');
    }
}

// ========================================
// NOTIFICATION SYSTEM
// ========================================

/**
 * Show notification toast
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error, info)
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '1rem 1.5rem',
        borderRadius: '0.5rem',
        color: 'white',
        fontWeight: '600',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        zIndex: '9999',
        animation: 'slideIn 0.3s ease',
        maxWidth: '300px'
    });

    // Set background color based on type
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)';
    } else {
        notification.style.background = 'linear-gradient(135deg, #7C3AED 0%, #3B82F6 100%)';
    }

    // Add to page
    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        notification.style.transition = 'all 0.3s ease';

        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Format price to currency
 * @param {number} price - Price value
 * @returns {string} Formatted price
 */
function formatPrice(price) {
    return `$${price.toFixed(2)}`;
}

/**
 * Smooth scroll to element
 * @param {string} elementId - Element ID to scroll to
 */
function scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

// ========================================
// PRODUCT DATA (for demonstration)
// ========================================

const products = [
    {
        id: 1,
        name: 'Premium Laptop Pro',
        price: 1299.99,
        description: 'High-performance laptop with latest processor and stunning display',
        image: 'https://via.placeholder.com/300x250/667eea/ffffff?text=Laptop+Pro',
        category: 'Laptops'
    },
    {
        id: 2,
        name: 'Wireless Mouse Elite',
        price: 49.99,
        description: 'Ergonomic wireless mouse with precision tracking',
        image: 'https://via.placeholder.com/300x250/764ba2/ffffff?text=Mouse+Elite',
        category: 'Accessories'
    },
    {
        id: 3,
        name: 'Mechanical Keyboard RGB',
        price: 129.99,
        description: 'RGB backlit mechanical keyboard for gaming and productivity',
        image: 'https://via.placeholder.com/300x250/f093fb/ffffff?text=Keyboard+RGB',
        category: 'Accessories'
    },
    {
        id: 4,
        name: 'Smartphone X Pro',
        price: 999.99,
        description: 'Latest flagship smartphone with advanced camera system',
        image: 'https://via.placeholder.com/300x250/4facfe/ffffff?text=Phone+X+Pro',
        category: 'Phones'
    },
    {
        id: 5,
        name: '4K Monitor Ultra',
        price: 599.99,
        description: '32-inch 4K monitor with HDR support',
        image: 'https://via.placeholder.com/300x250/00f2fe/ffffff?text=Monitor+4K',
        category: 'Monitors'
    },
    {
        id: 6,
        name: 'Noise-Cancelling Headphones',
        price: 299.99,
        description: 'Premium headphones with active noise cancellation',
        image: 'https://via.placeholder.com/300x250/43e97b/ffffff?text=Headphones',
        category: 'Audio'
    },
    {
        id: 7,
        name: 'Portable SSD 1TB',
        price: 149.99,
        description: 'Ultra-fast portable SSD with 1TB storage',
        image: 'https://via.placeholder.com/300x250/38f9d7/ffffff?text=SSD+1TB',
        category: 'Storage'
    },
    {
        id: 8,
        name: 'Webcam HD Pro',
        price: 89.99,
        description: '1080p HD webcam with auto-focus and low-light correction',
        image: 'https://via.placeholder.com/300x250/fa709a/ffffff?text=Webcam+HD',
        category: 'Accessories'
    },
    {
        id: 9,
        name: 'Tablet Pro 12.9"',
        price: 799.99,
        description: 'Professional tablet with stylus support and all-day battery',
        image: 'https://via.placeholder.com/300x250/fee140/ffffff?text=Tablet+Pro',
        category: 'Tablets'
    },
    {
        id: 10,
        name: 'USB-C Hub 7-in-1',
        price: 59.99,
        description: 'Versatile USB-C hub with 7 ports for maximum connectivity',
        image: 'https://via.placeholder.com/300x250/30cfd0/ffffff?text=USB+Hub',
        category: 'Accessories'
    }
];

/**
 * Get product by ID
 * @param {number} productId - Product ID
 * @returns {object|null} Product object or null
 */
function getProductById(productId) {
    return products.find(p => p.id === productId) || null;
}

// Make functions globally available
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.calculateTotal = calculateTotal;
window.displayCart = displayCart;
window.getProductById = getProductById;
window.products = products;
