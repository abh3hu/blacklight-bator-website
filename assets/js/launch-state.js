/**
 * Launch State Manager
 * Handles transition from pre-launch to launch state
 */

class LaunchStateManager {
  constructor() {
    // Get launch date from centralized config
    const launchDateString = window.SiteConfig ? window.SiteConfig.launchDate : 'December 15, 2025 00:00:00';
    this.launchDate = new Date(launchDateString).getTime();
    this.isLaunched = false;
    this.checkInterval = null;
    
    // Check immediately
    this.checkLaunchState();
    
    // Check every minute if we're close to launch
    // Check more frequently (every 5 seconds) when within 1 hour of launch
    this.checkInterval = setInterval(() => {
      const timeRemaining = this.launchDate - new Date().getTime();
      
      if (timeRemaining <= 3600000) { // Within 1 hour
        this.checkLaunchState();
        // Check every 5 seconds when close
        clearInterval(this.checkInterval);
        this.checkInterval = setInterval(() => this.checkLaunchState(), 5000);
      } else {
        this.checkLaunchState();
      }
    }, 60000); // Default: check every minute
  }

  /**
   * Check if launch time has been reached
   */
  checkLaunchState() {
    const now = new Date().getTime();
    const timeRemaining = this.launchDate - now;

    // If time has passed and not yet launched, enable purchase
    if (timeRemaining <= 0 && !this.isLaunched) {
      this.enablePurchase();
    }
    
    // Also check server-side launch state
    this.checkServerLaunchState();
  }

  /**
   * Check server-side launch state
   */
  async checkServerLaunchState() {
    try {
      const response = await fetch('/api/launch-state');
      const data = await response.json();
      
      if (data.success && data.isLaunched && !this.isLaunched) {
        this.enablePurchase();
      }
    } catch (error) {
      // If server check fails, rely on client-side timer
      console.warn('Failed to check server launch state:', error);
    }
  }

  /**
   * Enable purchase functionality
   */
  enablePurchase() {
    if (this.isLaunched) return; // Already launched
    
    this.isLaunched = true;
    console.log('🚀 Launch state activated!');

    // Update UI elements
    this.removeComingSoonOverlays();
    this.enableAddToCartButtons();
    this.updateCountdownMessages();
    this.updateProductCardStates();

    // Play celebratory animation
    this.playLaunchAnimation();

    // Update server state
    this.updateServerLaunchState();

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('launch:activated', {
      detail: { launchDate: this.launchDate }
    }));

    // Track launch event (analytics)
    if (typeof gtag !== 'undefined') {
      gtag('event', 'site_launched', {
        'event_category': 'System',
        'event_label': 'Launch'
      });
    }
  }

  /**
   * Remove Coming Soon overlays
   */
  removeComingSoonOverlays() {
    document.querySelectorAll('.coming-soon-overlay').forEach(el => {
      el.classList.add('fade-out');
      setTimeout(() => {
        if (el.parentElement) {
          el.remove();
        }
      }, 1000);
    });
  }

  /**
   * Enable Add to Cart buttons
   */
  enableAddToCartButtons() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      // Only enable if not sold out
      if (!btn.classList.contains('sold-out')) {
        btn.disabled = false;
        btn.textContent = 'Add to Cart';
        btn.classList.remove('disabled');
        btn.classList.add('pulse-animation');
        
        // Remove pulse animation after 3 seconds
        setTimeout(() => {
          btn.classList.remove('pulse-animation');
        }, 3000);
      }
    });
  }

  /**
   * Update countdown messages to launched state
   */
  updateCountdownMessages() {
    document.querySelectorAll('.countdown-container').forEach(container => {
      container.innerHTML = `
        <div class="launched-message">
          <div class="launched-icon">🚀</div>
          <div class="launched-text">NOW LIVE!</div>
          <div class="launched-subtext">Purchase your Blacklight Bator Box now</div>
        </div>
      `;
    });
  }

  /**
   * Update product card states
   */
  updateProductCardStates() {
    document.querySelectorAll('.product-card').forEach(card => {
      card.classList.add('launched');
      card.classList.remove('pre-launch');
    });

    // Update future variant badges for available product
    const basicBoxBadge = document.querySelector('[data-product-id="basic-box"] .future-variant-badge');
    if (basicBoxBadge) {
      basicBoxBadge.textContent = 'Available Now';
      basicBoxBadge.style.background = 'rgba(0, 243, 255, 0.2)';
      basicBoxBadge.style.borderColor = 'var(--color-neon-blue)';
      basicBoxBadge.style.color = 'var(--color-neon-blue)';
    }
  }

  /**
   * Play celebratory launch animation
   */
  playLaunchAnimation() {
    // Check if celebration has already been shown
    const celebrationShown = localStorage.getItem('launchCelebrationShown');
    if (celebrationShown === 'true') {
      // Already shown once, skip the animation
      return;
    }

    // Create launch celebration overlay
    const launchOverlay = document.createElement('div');
    launchOverlay.className = 'launch-celebration';
    launchOverlay.innerHTML = `
      <button class="celebration-close" aria-label="Close launch celebration">
        <span>×</span>
      </button>
      <div class="celebration-content">
        <div class="celebration-icon">🎉</div>
        <div class="celebration-title">NOW LIVE!</div>
        <div class="celebration-subtitle">Blacklight Bator Box is now available</div>
      </div>
    `;
    
    document.body.appendChild(launchOverlay);

    // Get close button
    const closeButton = launchOverlay.querySelector('.celebration-close');
    
    // Function to close the celebration
    const closeCelebration = () => {
      // Mark as shown in localStorage
      localStorage.setItem('launchCelebrationShown', 'true');
      
      launchOverlay.classList.add('fade-out');
      setTimeout(() => {
        if (launchOverlay.parentElement) {
          launchOverlay.parentElement.removeChild(launchOverlay);
        }
      }, 500);
    };

    // Add close button click handler
    if (closeButton) {
      closeButton.addEventListener('click', closeCelebration);
    }

    // Also close on overlay click (outside content)
    launchOverlay.addEventListener('click', (e) => {
      if (e.target === launchOverlay) {
        closeCelebration();
      }
    });

    // Trigger animation
    setTimeout(() => {
      launchOverlay.classList.add('active');
    }, 10);

    // Auto-remove after 5 seconds if not manually closed
    setTimeout(() => {
      if (launchOverlay.parentElement && !launchOverlay.classList.contains('fade-out')) {
        closeCelebration();
      }
    }, 5000);
  }

  /**
   * Update server launch state
   */
  async updateServerLaunchState() {
    try {
      await fetch('/api/launch-state', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isLaunched: true,
          launchTime: new Date().toISOString()
        }),
      });
    } catch (error) {
      console.error('Failed to update server launch state:', error);
      // Non-critical - continue anyway
    }
  }

  /**
   * Get launch state
   */
  getLaunchState() {
    return {
      isLaunched: this.isLaunched,
      launchDate: this.launchDate,
      timeRemaining: Math.max(0, this.launchDate - new Date().getTime())
    };
  }

  /**
   * Manually trigger launch (for testing)
   */
  forceLaunch() {
    console.warn('Force launching - this should only be used for testing');
    this.enablePurchase();
  }

  /**
   * Destroy launch manager
   */
  destroy() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }
}

// Initialize launch state manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Wait for countdown timer if it exists
  if (window.countdownTimer) {
    // Listen for countdown launch event
    window.addEventListener('countdown:launched', () => {
      if (window.launchStateManager) {
        window.launchStateManager.enablePurchase();
      }
    });
  }

  const launchStateManager = new LaunchStateManager();
  
  // Store globally for access
  window.launchStateManager = launchStateManager;

  // Also expose for testing
  window.forceLaunch = () => launchStateManager.forceLaunch();
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LaunchStateManager;
}

