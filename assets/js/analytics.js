/**
 * Analytics Manager
 * Comprehensive tracking for key metrics and conversion funnels
 */

class AnalyticsManager {
  constructor() {
    this.sessionStart = Date.now();
    this.pageStart = Date.now();
    this.isInitialized = false;
    this.events = [];
    
    // Initialize analytics
    this.init();
  }

  /**
   * Initialize analytics
   */
  init() {
    // Check if Google Analytics is configured
    this.initGoogleAnalytics();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Track page view
    this.trackPageView();
    
    // Track session duration on unload
    this.trackSessionDuration();
    
    this.isInitialized = true;
  }

  /**
   * Initialize Google Analytics (GA4)
   * Replace GA_MEASUREMENT_ID with your actual Google Analytics ID
   */
  initGoogleAnalytics() {
    // Check for GA Measurement ID in environment or config
    const gaId = window.GA_MEASUREMENT_ID || process.env.GA_MEASUREMENT_ID;
    
    if (!gaId) {
      console.warn('Google Analytics ID not configured. Analytics will run in console mode only.');
      console.info('To enable Google Analytics, set GA_MEASUREMENT_ID (e.g., G-XXXXXXXXXX)');
      return;
    }

    // Load Google Analytics script
    const script1 = document.createElement('script');
    script1.async = true;
    script1.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.appendChild(script1);

    // Initialize gtag
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;

    gtag('js', new Date());
    gtag('config', gaId, {
      page_path: window.location.pathname,
      send_page_view: true
    });

    console.log('Google Analytics initialized with ID:', gaId);
  }

  /**
   * Track page view
   */
  trackPageView(page = null) {
    const pagePath = page || window.location.pathname;
    
    if (typeof gtag !== 'undefined') {
      gtag('event', 'page_view', {
        page_path: pagePath,
        page_title: document.title
      });
    }
    
    this.logEvent('PageView', { page: pagePath });
  }

  /**
   * Track custom event
   */
  trackEvent(category, action, label = null, value = null, additionalParams = {}) {
    const eventData = {
      event_category: category,
      event_label: label,
      value: value,
      ...additionalParams
    };

    // Send to Google Analytics if available
    if (typeof gtag !== 'undefined') {
      gtag('event', action, eventData);
    }

    // Log to console for debugging
    this.logEvent(action, {
      category,
      label,
      value,
      ...additionalParams
    });

    // Store event locally
    this.events.push({
      timestamp: new Date().toISOString(),
      category,
      action,
      label,
      value,
      ...additionalParams
    });
  }

  /**
   * Track email signup
   */
  trackEmailSignup(source = 'PreLaunch') {
    this.trackEvent('Engagement', 'EmailSignup', source, 1);
  }

  /**
   * Track age verification
   */
  trackAgeVerification(action) {
    this.trackEvent('Navigation', 'AgeVerification', action);
  }

  /**
   * Track product page view
   */
  trackProductView(productId = null) {
    this.trackEvent('Ecommerce', 'ViewItem', productId);
  }

  /**
   * Track add to cart
   */
  trackAddToCart(productId) {
    this.trackEvent('Ecommerce', 'AddToCart', productId, 1);
  }

  /**
   * Track checkout initiation
   */
  trackBeginCheckout(productId) {
    this.trackEvent('Ecommerce', 'BeginCheckout', productId, 1);
  }

  /**
   * Track purchase completion
   */
  trackPurchase(transactionId, productId, value = null) {
    this.trackEvent('Ecommerce', 'Purchase', productId, value, {
      transaction_id: transactionId
    });
  }

  /**
   * Track session duration
   */
  trackSessionDuration() {
    window.addEventListener('beforeunload', () => {
      const duration = (Date.now() - this.sessionStart) / 1000; // in seconds
      
      this.trackEvent('Engagement', 'SessionDuration', 'Seconds', Math.round(duration));
      
      // Track if goal was met (90+ seconds)
      if (duration >= 90) {
        this.trackEvent('Goals', 'SessionDurationGoal', 'Met', 1);
      }
    });

    // Also track on page visibility change (for mobile browsers)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        const duration = (Date.now() - this.sessionStart) / 1000;
        if (duration >= 90) {
          this.trackEvent('Goals', 'SessionDurationGoal', 'Met', 1);
        }
      }
    });
  }

  /**
   * Track conversion funnel step
   */
  trackFunnelStep(step, stepNumber) {
    this.trackEvent('Funnel', 'Step', step, stepNumber);
  }

  /**
   * Track goal progress
   */
  trackGoal(goalName, progress, target) {
    const percentage = (progress / target) * 100;
    this.trackEvent('Goals', goalName, 'Progress', percentage, {
      progress,
      target,
      percentage: Math.round(percentage)
    });
  }

  /**
   * Set up event listeners for automatic tracking
   */
  setupEventListeners() {
    // Email signups (handled by email-form.js, but ensure tracking)
    window.addEventListener('email:signup', (e) => {
      this.trackEmailSignup('PreLaunch');
    });

    // Age verification (handled by age-verification.js)
    window.addEventListener('age:verified', () => {
      this.trackAgeVerification('Confirmed');
      this.trackFunnelStep('AgeVerification', 2);
    });

    window.addEventListener('age:rejected', () => {
      this.trackAgeVerification('Rejected');
    });

    // Product page views
    if (window.location.pathname.includes('product')) {
      this.trackProductView();
      this.trackFunnelStep('ProductPage', 3);
    }

    // Add to Cart clicks (handled by checkout.js, but ensure tracking)
    window.addEventListener('checkout:initiated', (e) => {
      if (e.detail && e.detail.productId) {
        this.trackAddToCart(e.detail.productId);
        this.trackBeginCheckout(e.detail.productId);
        this.trackFunnelStep('Checkout', 4);
      }
    });

    // Purchase completion (handled by checkout.js)
    window.addEventListener('purchase:completed', (e) => {
      if (e.detail) {
        this.trackPurchase(
          e.detail.transactionId || e.detail.sessionId,
          e.detail.productId,
          e.detail.value
        );
        this.trackFunnelStep('Purchase', 5);
      }
    });

    // Launch activation
    window.addEventListener('launch:activated', () => {
      this.trackEvent('System', 'LaunchActivated');
    });

    // Inventory updates
    window.addEventListener('inventory:updated', (e) => {
      if (e.detail && e.detail.soldOut) {
        this.trackEvent('Inventory', 'SoldOut');
      }
      if (e.detail && e.detail.lowStock) {
        this.trackEvent('Inventory', 'LowStock', null, e.detail.count);
      }
    });

    // Track landing page as first funnel step
    if (window.location.pathname === '/' || window.location.pathname === '/index.html') {
      this.trackFunnelStep('LandingPage', 1);
    }
  }

  /**
   * Log event to console (for debugging)
   */
  logEvent(action, data = {}) {
    if (process.env.NODE_ENV === 'development' || !window.GA_MEASUREMENT_ID) {
      console.log(`[Analytics] ${action}`, data);
    }
  }

  /**
   * Get all tracked events (for debugging)
   */
  getEvents() {
    return this.events;
  }

  /**
   * Clear events (for testing)
   */
  clearEvents() {
    this.events = [];
  }
}

// Initialize analytics when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const analytics = new AnalyticsManager();
  
  // Store globally for access
  window.analytics = analytics;
  window.analyticsManager = analytics;
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AnalyticsManager;
}

