/**
 * Background Neon Animations
 * Enhanced with GSAP for smooth, performant animations
 * Creates animated neon elements for cyberpunk aesthetic
 */

class BackgroundAnimations {
  constructor(container) {
    this.container = container || document.body;
    this.elements = [];
    this.animationFrame = null;
    this.isAnimating = false;
    this.gsap = null;
    this.hasGSAP = false;
    
    // Check if GSAP is available
    if (typeof gsap !== 'undefined') {
      this.gsap = gsap;
      this.hasGSAP = true;
    }
  }

  /**
   * Initialize background animations
   */
  init() {
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    // Wait for GSAP to load if available, otherwise use CSS animations
    if (this.hasGSAP) {
      this.createGSAPAnimations();
    } else {
      // Fallback to CSS animations
      this.createGeometricElements();
      this.startAnimation();
    }
  }

  /**
   * Create enhanced animations using GSAP
   */
  createGSAPAnimations() {
    // Create container for animated elements
    const animationContainer = document.createElement('div');
    animationContainer.className = 'geometric-container gsap-enhanced';
    this.container.appendChild(animationContainer);

    // Create geometric elements
    const elements = [];
    
    // Create floating triangles with GSAP
    for (let i = 0; i < 15; i++) {
      const triangle = this.createTriangleElement();
      animationContainer.appendChild(triangle);
      elements.push(triangle);
      
      // Animate with GSAP
      const duration = 10 + Math.random() * 20;
      const xOffset = (Math.random() * 200) - 100;
      const yOffset = (Math.random() * 200) - 100;
      
      this.gsap.set(triangle, {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        rotation: Math.random() * 360,
        scale: 0.5 + Math.random() * 1.5,
        opacity: 0.1 + Math.random() * 0.3
      });
      
      // Continuous floating animation
      this.gsap.to(triangle, {
        duration: duration,
        x: `+=${xOffset}`,
        y: `+=${yOffset}`,
        rotation: `+=${(Math.random() * 360) - 180}`,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
      
      // Opacity pulse
      this.gsap.to(triangle, {
        duration: 1.5 + Math.random() * 2,
        opacity: 0.1 + Math.random() * 0.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    }

    // Create glowing lines with GSAP
    for (let i = 0; i < 8; i++) {
      const line = this.createGlowingLineElement();
      animationContainer.appendChild(line);
      elements.push(line);
      
      const duration = 2 + Math.random() * 3;
      const opacityRange = 0.2 + Math.random() * 0.4;
      
      this.gsap.set(line, {
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        rotation: Math.random() * 360,
        opacity: opacityRange
      });
      
      // Glow pulse animation
      this.gsap.to(line, {
        duration: duration,
        opacity: opacityRange + 0.2,
        scale: 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
      
      // Slow rotation
      this.gsap.to(line, {
        duration: 20 + Math.random() * 20,
        rotation: `+=${360}`,
        repeat: -1,
        ease: 'none'
      });
    }

    this.elements = elements;
    
    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 250);
    }, { passive: true });
  }

  /**
   * Create triangle element
   */
  createTriangleElement() {
    const triangle = document.createElement('div');
    triangle.className = 'triangle triangle-gsap';
    
    const size = 20 + Math.random() * 40;
    const colors = [
      'var(--color-neon-blue)',
      'var(--color-magenta)',
      'var(--color-violet)',
      'var(--color-cyber-orange)'
    ];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    triangle.style.width = '0';
    triangle.style.height = '0';
    triangle.style.borderLeft = `${size / 2}px solid transparent`;
    triangle.style.borderRight = `${size / 2}px solid transparent`;
    triangle.style.borderBottom = `${size}px solid ${color}`;
    triangle.style.position = 'absolute';
    triangle.style.filter = `blur(${1 + Math.random()}px)`;
    triangle.style.willChange = 'transform, opacity';
    
    return triangle;
  }

  /**
   * Create glowing line element
   */
  createGlowingLineElement() {
    const line = document.createElement('div');
    line.className = 'glowing-line glowing-line-gsap';
    
    const isHorizontal = Math.random() > 0.5;
    const length = 100 + Math.random() * 150;
    
    if (isHorizontal) {
      line.style.width = `${length}px`;
      line.style.height = '2px';
    } else {
      line.style.width = '2px';
      line.style.height = `${length}px`;
    }
    
    line.style.background = 'var(--gradient-neon-blue)';
    line.style.filter = 'blur(1px)';
    line.style.position = 'absolute';
    line.style.transformOrigin = 'center';
    line.style.willChange = 'transform, opacity';
    
    return line;
  }

  /**
   * Handle window resize for GSAP animations
   */
  handleResize() {
    if (!this.hasGSAP || this.elements.length === 0) return;
    
    // Reposition elements to fit new viewport
    this.elements.forEach(element => {
      const currentX = this.gsap.getProperty(element, 'x');
      const currentY = this.gsap.getProperty(element, 'y');
      
      // Keep elements within bounds
      if (currentX > window.innerWidth) {
        this.gsap.set(element, { x: window.innerWidth - 50 });
      }
      if (currentY > window.innerHeight) {
        this.gsap.set(element, { y: window.innerHeight - 50 });
      }
    });
  }

  /**
   * Create geometric elements for animation
   */
  createGeometricElements() {
    // Create container for animated elements
    const animationContainer = document.createElement('div');
    animationContainer.className = 'geometric-container';
    this.container.appendChild(animationContainer);

    // Create floating triangles
    this.createTriangles(animationContainer, 8);
    
    // Create glowing lines
    this.createGlowingLines(animationContainer, 6);
  }

  /**
   * Create floating triangle elements
   */
  createTriangles(container, count) {
    const colors = [
      'var(--color-neon-blue)',
      'var(--color-magenta)',
      'var(--color-violet)',
      'var(--color-cyber-orange)'
    ];

    for (let i = 0; i < count; i++) {
      const triangle = document.createElement('div');
      triangle.className = 'triangle';
      
      const size = 20 + Math.random() * 40;
      const color = colors[Math.floor(Math.random() * colors.length)];
      
      triangle.style.width = '0';
      triangle.style.height = '0';
      triangle.style.borderLeft = `${size / 2}px solid transparent`;
      triangle.style.borderRight = `${size / 2}px solid transparent`;
      triangle.style.borderBottom = `${size}px solid ${color}`;
      triangle.style.position = 'absolute';
      triangle.style.left = `${Math.random() * 100}%`;
      triangle.style.top = `${Math.random() * 100}%`;
      triangle.style.opacity = 0.1 + Math.random() * 0.2;
      triangle.style.filter = `blur(${1 + Math.random()}px)`;
      
      // Random animation delay
      const delay = Math.random() * 5;
      triangle.style.animationDelay = `${delay}s`;
      triangle.style.animation = `float ${6 + Math.random() * 4}s ease-in-out infinite`;
      
      container.appendChild(triangle);
      this.elements.push(triangle);
    }
  }

  /**
   * Create glowing line elements
   */
  createGlowingLines(container, count) {
    for (let i = 0; i < count; i++) {
      const line = document.createElement('div');
      line.className = 'glowing-line';
      
      const isHorizontal = Math.random() > 0.5;
      const length = 100 + Math.random() * 150;
      
      if (isHorizontal) {
        line.style.width = `${length}px`;
        line.style.height = '2px';
        line.style.left = `${Math.random() * 100}%`;
        line.style.top = `${Math.random() * 100}%`;
      } else {
        line.style.width = '2px';
        line.style.height = `${length}px`;
        line.style.left = `${Math.random() * 100}%`;
        line.style.top = `${Math.random() * 100}%`;
      }
      
      line.style.background = 'var(--gradient-neon-blue)';
      line.style.opacity = 0.2 + Math.random() * 0.3;
      line.style.filter = 'blur(1px)';
      line.style.animation = `glow-pulse ${2 + Math.random() * 2}s ease-in-out infinite`;
      
      container.appendChild(line);
      this.elements.push(line);
    }
  }

  /**
   * Start animation loop
   */
  startAnimation() {
    if (this.isAnimating) return;
    
    this.isAnimating = true;
    this.animate();
  }

  /**
   * Animation loop
   */
  animate() {
    // Additional per-frame animations can be added here
    // For now, CSS animations handle most of the work
    
    if (this.isAnimating) {
      this.animationFrame = requestAnimationFrame(() => this.animate());
    }
  }

  /**
   * Stop animations
   */
  stop() {
    this.isAnimating = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  }

  /**
   * Clean up elements
   */
  destroy() {
    this.stop();
    this.elements.forEach(element => {
      if (element.parentElement) {
        element.parentElement.removeChild(element);
      }
    });
    this.elements = [];
  }
}

// Initialize background animations when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const backgroundAnimations = new BackgroundAnimations();
  backgroundAnimations.init();

  // Store globally for access if needed
  window.backgroundAnimations = backgroundAnimations;
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = BackgroundAnimations;
}

