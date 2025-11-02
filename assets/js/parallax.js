/**
 * Parallax Scroll Effects
 * Creates subtle parallax effects on scroll for enhanced depth
 */

class ParallaxController {
  constructor() {
    this.elements = [];
    this.scrollY = 0;
    this.isScrolling = false;
    this.rafId = null;
  }

  /**
   * Initialize parallax effects
   */
  init() {
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    // Find all elements with parallax data attributes
    this.elements = Array.from(document.querySelectorAll('[data-parallax]'));
    
    if (this.elements.length === 0) {
      return;
    }

    // Throttled scroll handler
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          this.update();
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    // Initial update
    this.update();
  }

  /**
   * Update parallax positions based on scroll
   */
  update() {
    this.scrollY = window.pageYOffset || window.scrollY || 0;

    this.elements.forEach(element => {
      const speed = parseFloat(element.dataset.parallax) || 0.5;
      const offset = this.scrollY * speed;
      
      // Apply transform
      element.style.transform = `translateY(${offset}px)`;
    });
  }

  /**
   * Add parallax to an element
   */
  addElement(element, speed = 0.5) {
    if (element && !this.elements.includes(element)) {
      element.setAttribute('data-parallax', speed.toString());
      this.elements.push(element);
    }
  }

  /**
   * Remove parallax from an element
   */
  removeElement(element) {
    const index = this.elements.indexOf(element);
    if (index > -1) {
      this.elements.splice(index, 1);
      element.removeAttribute('data-parallax');
      element.style.transform = '';
    }
  }

  /**
   * Destroy parallax controller
   */
  destroy() {
    this.elements.forEach(element => {
      element.style.transform = '';
      element.removeAttribute('data-parallax');
    });
    this.elements = [];
    
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }
}

// Initialize parallax when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const parallax = new ParallaxController();
  parallax.init();

  // Store globally for access
  window.parallaxController = parallax;
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ParallaxController;
}

