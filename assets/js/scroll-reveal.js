/**
 * Scroll Reveal Animations
 * Uses Intersection Observer API for performant scroll-triggered animations
 */

class ScrollReveal {
  constructor(options = {}) {
    this.options = {
      threshold: options.threshold || 0.1,
      rootMargin: options.rootMargin || '0px 0px -50px 0px',
      delay: options.delay || 0,
      duration: options.duration || 800,
      ...options
    };

    this.observer = null;
    this.elements = [];
  }

  /**
   * Initialize the scroll reveal observer
   */
  init() {
    // Check for Intersection Observer support
    if (!('IntersectionObserver' in window)) {
      // Fallback: show all elements immediately
      this.fallback();
      return;
    }

    // Create observer
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.reveal(entry.target);
            // Stop observing once revealed
            this.observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: this.options.threshold,
        rootMargin: this.options.rootMargin
      }
    );

    // Observe all elements with reveal-section class
    this.elements = document.querySelectorAll('.reveal-section');
    this.elements.forEach(element => {
      this.observer.observe(element);
    });
  }

  /**
   * Reveal an element with animation
   */
  reveal(element) {
    // Add delay if specified
    const delay = element.dataset.revealDelay || this.options.delay;

    setTimeout(() => {
      element.classList.add('revealed');
    }, delay);
  }

  /**
   * Fallback for browsers without Intersection Observer
   */
  fallback() {
    this.elements = document.querySelectorAll('.reveal-section');
    this.elements.forEach(element => {
      element.classList.add('revealed');
    });
  }

  /**
   * Destroy the observer
   */
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}

// Initialize scroll reveal when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const scrollReveal = new ScrollReveal({
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  scrollReveal.init();

  // Store globally for access if needed
  window.scrollReveal = scrollReveal;
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ScrollReveal;
}

