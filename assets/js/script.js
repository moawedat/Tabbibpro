/**
 * Tabbib Pro - Main JavaScript
 *
 * Alpine.js components and utilities for the booking system
 */

// Global Configuration
const CONFIG = {
    BOOKING_FEE: 50,
    CURRENCY: 'د.ل',
    WORK_DAYS: [0, 1, 2, 3, 4, 6], // Sunday to Thursday + Saturday (skip Friday = 5)
    START_HOUR: 10,
    END_HOUR: 22,
    SLOT_DURATION: 30, // minutes
    MAX_DAYS_AHEAD: 14,
    PHONE_PATTERN: /^09[0-9]{8}$/
};

// Arabic Day Names
const ARABIC_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

// Arabic Month Names
const ARABIC_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/**
 * Generate available dates for the next 14 days
 * Excludes Fridays (Libya weekend)
 */
function generateAvailableDates() {
    const dates = [];
    const today = new Date();
    let daysAdded = 0;
    let dayOffset = 1;

    while (daysAdded < CONFIG.MAX_DAYS_AHEAD) {
        const date = new Date(today);
        date.setDate(today.getDate() + dayOffset);

        // Skip Friday (day 5)
        if (date.getDay() !== 5) {
            dates.push({
                date: date,
                dateString: date.toISOString().split('T')[0],
                day: date.getDate(),
                dayName: ARABIC_DAYS[date.getDay()],
                month: ARABIC_MONTHS[date.getMonth()],
                fullDate: `${ARABIC_DAYS[date.getDay()]} ${date.getDate()} ${ARABIC_MONTHS[date.getMonth()]}`
            });
            daysAdded++;
        }

        dayOffset++;

        // Safety limit
        if (dayOffset > 30) break;
    }

    return dates;
}

/**
 * Generate time slots from 10 AM to 10 PM
 * 30-minute intervals
 */
function generateTimeSlots() {
    const morning = [];
    const evening = [];

    // Morning: 10:00 AM - 12:30 PM
    for (let hour = 10; hour <= 12; hour++) {
        const period = hour < 12 ? 'ص' : 'م';
        const displayHour = hour <= 12 ? hour : hour - 12;

        morning.push(`${displayHour}:00 ${period}`);
        if (hour < 12 || (hour === 12 && true)) {
            morning.push(`${displayHour}:30 ${period}`);
        }
    }

    // Evening: 1:00 PM - 10:00 PM
    for (let hour = 13; hour <= 22; hour++) {
        const displayHour = hour > 12 ? hour - 12 : hour;
        evening.push(`${displayHour}:00 م`);
        if (hour < 22) {
            evening.push(`${displayHour}:30 م`);
        }
    }

    return { morning, evening };
}

/**
 * Validate Libyan phone number
 */
function validatePhone(phone) {
    // Remove any spaces or dashes
    const cleaned = phone.replace(/[\s-]/g, '');
    return CONFIG.PHONE_PATTERN.test(cleaned);
}

/**
 * Generate unique booking reference
 */
function generateBookingReference() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `TB${timestamp}${random}`;
}

/**
 * Format currency
 */
function formatCurrency(amount) {
    return `${amount} ${CONFIG.CURRENCY}`;
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-xl shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        'bg-slate-800 text-white'
    }`;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, 20px)';
        toast.style.transition = 'all 0.3s ease';

        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

/**
 * Dark mode handler
 */
function initDarkMode() {
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
    }

    // Listen for system preference changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (e.matches) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    });
}

/**
 * Smooth scroll to element
 */
function scrollToElement(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

/**
 * Debounce function
 */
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

/**
 * Format phone number for display
 */
function formatPhoneDisplay(phone) {
    const cleaned = phone.replace(/[\s-]/g, '');
    if (cleaned.length === 10) {
        return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
    }
    return phone;
}

/**
 * Local storage helpers
 */
const storage = {
    get(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Error reading from localStorage:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Error writing to localStorage:', e);
            return false;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Error removing from localStorage:', e);
            return false;
        }
    }
};

/**
 * Session storage helpers
 */
const session = {
    get(key) {
        try {
            const item = sessionStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Error reading from sessionStorage:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Error writing to sessionStorage:', e);
            return false;
        }
    },

    remove(key) {
        try {
            sessionStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('Error removing from sessionStorage:', e);
            return false;
        }
    }
};

/**
 * Initialize page
 */
document.addEventListener('DOMContentLoaded', () => {
    initDarkMode();

    // Add smooth scrolling to anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Export for use in inline scripts
window.TabbibPro = {
    CONFIG,
    ARABIC_DAYS,
    ARABIC_MONTHS,
    generateAvailableDates,
    generateTimeSlots,
    validatePhone,
    generateBookingReference,
    formatCurrency,
    showToast,
    scrollToElement,
    debounce,
    formatPhoneDisplay,
    storage,
    session
};
