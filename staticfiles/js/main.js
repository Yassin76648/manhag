// ===========================
// Manhag Platform - JavaScript
// Modern Interactions
// ===========================

// ===========================
// Mobile Navigation Toggle
// ===========================
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            
            // Animate hamburger menu
            const spans = navToggle.querySelectorAll('span');
            if (navMenu.classList.contains('active')) {
                spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!navToggle.contains(event.target) && !navMenu.contains(event.target)) {
                navMenu.classList.remove('active');
                const spans = navToggle.querySelectorAll('span');
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
        
        // Close menu when pressing Escape
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                const spans = navToggle.querySelectorAll('span');
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }
});

// ===========================
// Progress Bar Animation
// ===========================
function animateProgress() {
    const progressBars = document.querySelectorAll('.progress-fill');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const targetWidth = bar.style.width;
                bar.style.width = '0%';
                
                // Trigger animation after a short delay
                setTimeout(() => {
                    bar.style.width = targetWidth;
                }, 100);
                
                observer.unobserve(bar);
            }
        });
    }, { threshold: 0.5 });
    
    progressBars.forEach(bar => observer.observe(bar));
}

// Run on page load
window.addEventListener('load', animateProgress);

// ===========================
// Card Entrance Animations
// ===========================
function initCardAnimations() {
    const cards = document.querySelectorAll('.subject-card, .feature-card, .lesson-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(card);
    });
}

// Run on page load
window.addEventListener('load', initCardAnimations);

// ===========================
// Smooth Scroll for Anchor Links
// ===========================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#' && href.length > 1) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const navHeight = document.querySelector('.navbar').offsetHeight;
                    const targetPosition = target.offsetTop - navHeight - 20;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', initSmoothScroll);

// ===========================
// Form Validation Helper
// ===========================
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input[required], textarea[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateInput(this);
            });
            
            input.addEventListener('input', function() {
                if (this.classList.contains('invalid')) {
                    validateInput(this);
                }
            });
        });
        
        form.addEventListener('submit', function(e) {
            let isValid = true;
            inputs.forEach(input => {
                if (!validateInput(input)) {
                    isValid = false;
                }
            });
            
            if (!isValid) {
                e.preventDefault();
            }
        });
    });
}

function validateInput(input) {
    if (input.value.trim() === '') {
        input.classList.add('invalid');
        input.style.borderColor = 'var(--error-color)';
        return false;
    } else {
        input.classList.remove('invalid');
        input.style.borderColor = '';
        return true;
    }
}

document.addEventListener('DOMContentLoaded', initFormValidation);

// ===========================
// Show Message/Alert Helper
// ===========================
function showMessage(message, type = 'success') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `alert alert-${type}`;
    messageDiv.textContent = message;
    messageDiv.style.position = 'fixed';
    messageDiv.style.top = '88px';
    messageDiv.style.right = '24px';
    messageDiv.style.zIndex = '9999';
    messageDiv.style.maxWidth = '400px';
    messageDiv.style.boxShadow = 'var(--shadow-xl)';
    messageDiv.style.animation = 'slideInRight 0.3s ease';
    
    document.body.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        messageDiv.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            messageDiv.remove();
        }, 300);
    }, 5000);
    
    // Click to dismiss
    messageDiv.addEventListener('click', () => {
        messageDiv.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            messageDiv.remove();
        }, 300);
    });
}

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(-100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(-100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ===========================
// Update Progress Percentage (Client-side helper)
// ===========================
function updateProgressDisplay(progressPercentage, selector) {
    const container = document.querySelector(selector);
    if (!container) return;
    
    const progressBar = container.querySelector('.progress-fill');
    const progressText = container.querySelector('.progress-percentage');
    
    if (progressBar) {
        progressBar.style.width = progressPercentage + '%';
    }
    
    if (progressText) {
        // Animate number counting
        const currentValue = parseInt(progressText.textContent) || 0;
        const targetValue = progressPercentage;
        const duration = 1000;
        const steps = 60;
        const increment = (targetValue - currentValue) / steps;
        let current = currentValue;
        
        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= targetValue) || (increment < 0 && current <= targetValue)) {
                current = targetValue;
                clearInterval(timer);
            }
            progressText.textContent = Math.round(current) + '%';
        }, duration / steps);
    }
}

// ===========================
// Keyboard Navigation Enhancement
// ===========================
function initKeyboardNavigation() {
    const cards = document.querySelectorAll('.subject-card, .lesson-card');
    
    cards.forEach((card) => {
        card.setAttribute('tabindex', '0');
        
        card.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const link = card.querySelector('a');
                if (link) {
                    link.click();
                }
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', initKeyboardNavigation);

// ===========================
// Lazy Load Images (if needed in future)
// ===========================
function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    } else {
        // Fallback for browsers without IntersectionObserver
        images.forEach(img => {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
        });
    }
}

document.addEventListener('DOMContentLoaded', initLazyLoad);

// ===========================
// Back to Top Button (Optional)
// ===========================
function initBackToTop() {
    const backToTopBtn = document.createElement('button');
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="18 15 12 9 6 15"/>
        </svg>
    `;
    backToTopBtn.style.cssText = `
        position: fixed;
        bottom: 32px;
        right: 32px;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background-color: var(--primary-600);
        color: white;
        border: none;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        box-shadow: var(--shadow-lg);
        transition: all 0.3s ease;
        z-index: 999;
    `;
    
    document.body.appendChild(backToTopBtn);
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.style.display = 'flex';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });
    
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    backToTopBtn.addEventListener('mouseenter', () => {
        backToTopBtn.style.transform = 'translateY(-4px)';
        backToTopBtn.style.boxShadow = 'var(--shadow-xl)';
    });
    
    backToTopBtn.addEventListener('mouseleave', () => {
        backToTopBtn.style.transform = 'translateY(0)';
        backToTopBtn.style.boxShadow = 'var(--shadow-lg)';
    });
}

// Uncomment to enable back to top button
// document.addEventListener('DOMContentLoaded', initBackToTop);

// ===========================
// Print Styles Helper
// ===========================
function preparePrint() {
    window.addEventListener('beforeprint', () => {
        document.querySelector('.navbar').style.display = 'none';
        document.querySelector('.footer').style.display = 'none';
        const sidebar = document.querySelector('.lesson-sidebar');
        if (sidebar) sidebar.style.display = 'none';
    });
    
    window.addEventListener('afterprint', () => {
        document.querySelector('.navbar').style.display = '';
        document.querySelector('.footer').style.display = '';
        const sidebar = document.querySelector('.lesson-sidebar');
        if (sidebar) sidebar.style.display = '';
    });
}

preparePrint();

// ===========================
// Utility: Debounce Function
// ===========================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===========================
// Export functions for Django templates
// ===========================
window.manhagPlatform = {
    showMessage: showMessage,
    updateProgressDisplay: updateProgressDisplay,
    animateProgress: animateProgress
};

// ===========================
// Performance Monitoring (Optional)
// ===========================
if ('PerformanceObserver' in window) {
    try {
        const perfObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                // Log performance metrics for debugging
                if (entry.duration > 1000) {
                    console.warn('Slow operation detected:', entry.name, entry.duration + 'ms');
                }
            }
        });
        perfObserver.observe({ entryTypes: ['measure', 'navigation'] });
    } catch (e) {
        // PerformanceObserver not supported or failed
    }
}

// ===========================
// Console Welcome Message
// ===========================
console.log('%cمنهاج Platform', 'font-size: 24px; font-weight: bold; color: #2563eb;');
console.log('%cPowered by Django & Modern Web Technologies', 'font-size: 12px; color: #6b7280;');