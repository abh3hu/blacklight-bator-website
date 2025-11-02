/**
 * Checkout System
 * Handles checkout flow, validation, and payment processing
 */

class CheckoutManager {
  constructor() {
    this.currentSession = null;
  }

  /**
   * Initiate checkout for a product
   */
  async initiateCheckout(productId) {
    try {
      // Get user email if available (from email signup or form)
      const userEmail = this.getUserEmail();

      // Step 1: Check if user already purchased
      if (userEmail) {
        const hasPurchased = await this.checkPreviousPurchase(userEmail);
        if (hasPurchased) {
          this.showError('You have already purchased this product. Limit one per customer.');
          return false;
        }
      }

      // Step 2: Check inventory
      const inventoryAvailable = await this.checkInventory();
      if (!inventoryAvailable) {
        this.showError('Sorry, this product is sold out.');
        return false;
      }

      // Step 3: Create checkout session
      const session = await this.createCheckoutSession(productId, userEmail);
      if (!session) {
        return false;
      }

      this.currentSession = session;

      // Step 4: Redirect to checkout or payment gateway
      if (session.checkoutUrl) {
        // For now, show checkout page
        // In production, redirect to payment gateway (CCBill, Epoch, SegPay)
        window.location.href = session.checkoutUrl;
      } else {
        this.showError('Failed to create checkout session. Please try again.');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Checkout error:', error);
      this.showError('Connection error. Please try again.');
      return false;
    }
  }

  /**
   * Check if user has previously purchased
   */
  async checkPreviousPurchase(email) {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'check-previous-purchase',
          email: email
        }),
      });

      const data = await response.json();

      if (data.success && data.hasPurchased) {
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error checking previous purchase:', error);
      return false; // Allow checkout to proceed if check fails
    }
  }

  /**
   * Check inventory availability
   */
  async checkInventory() {
    try {
      if (window.inventoryTracker) {
        const count = window.inventoryTracker.getCount();
        return count > 0;
      }

      // Fallback: check via API
      const response = await fetch('/api/inventory');
      const data = await response.json();

      if (data.success && data.count > 0) {
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error checking inventory:', error);
      return false; // Deny checkout if inventory check fails
    }
  }

  /**
   * Create checkout session
   */
  async createCheckoutSession(productId, email) {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'create-checkout',
          productId: productId,
          email: email
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Track checkout initiation (analytics)
        if (typeof gtag !== 'undefined') {
          gtag('event', 'begin_checkout', {
            'event_category': 'Commerce',
            'event_label': productId,
            'value': 1
          });
        }

        // Dispatch custom event for analytics manager
        window.dispatchEvent(new CustomEvent('checkout:initiated', {
          detail: { productId }
        }));

        return data;
      } else {
        this.showError(data.message || 'Failed to create checkout session');
        return null;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      this.showError('Connection error. Please try again.');
      return null;
    }
  }

  /**
   * Get user email from various sources
   */
  getUserEmail() {
    // Try to get from localStorage (email signup)
    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail) {
      return savedEmail;
    }

    // Try to get from form input
    const emailInput = document.querySelector('input[type="email"]');
    if (emailInput && emailInput.value) {
      return emailInput.value;
    }

    // Return null if no email found
    return null;
  }

  /**
   * Show error message
   */
  showError(message) {
    // Create or update error message element
    let errorElement = document.querySelector('.checkout-error');
    
    if (!errorElement) {
      errorElement = document.createElement('div');
      errorElement.className = 'checkout-error';
      errorElement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(255, 145, 0, 0.95);
        color: var(--color-background);
        padding: var(--spacing-md) var(--spacing-lg);
        border-radius: var(--radius-md);
        box-shadow: var(--glow-effect-orange);
        z-index: 1000;
        max-width: 400px;
        animation: fade-in-up 0.3s ease-out;
      `;
      document.body.appendChild(errorElement);
    }

    errorElement.textContent = message;
    errorElement.style.display = 'block';

    // Auto-hide after 5 seconds
    setTimeout(() => {
      if (errorElement) {
        errorElement.style.animation = 'fade-out 0.3s ease-out';
        setTimeout(() => {
          if (errorElement && errorElement.parentElement) {
            errorElement.parentElement.removeChild(errorElement);
          }
        }, 300);
      }
    }, 5000);
  }

  /**
   * Show success message
   */
  showSuccess(message) {
    // Similar to showError but with success styling
    let successElement = document.querySelector('.checkout-success');
    
    if (!successElement) {
      successElement = document.createElement('div');
      successElement.className = 'checkout-success';
      successElement.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: rgba(0, 243, 255, 0.95);
        color: var(--color-background);
        padding: var(--spacing-md) var(--spacing-lg);
        border-radius: var(--radius-md);
        box-shadow: var(--glow-effect-blue);
        z-index: 1000;
        max-width: 400px;
        animation: fade-in-up 0.3s ease-out;
      `;
      document.body.appendChild(successElement);
    }

    successElement.textContent = message;
    successElement.style.display = 'block';

    setTimeout(() => {
      if (successElement) {
        successElement.style.animation = 'fade-out 0.3s ease-out';
        setTimeout(() => {
          if (successElement && successElement.parentElement) {
            successElement.parentElement.removeChild(successElement);
          }
        }, 300);
      }
    }, 5000);
  }

  /**
   * Handle payment callback (called by payment gateway redirect)
   */
  async handlePaymentCallback(sessionId, status) {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'payment-callback',
          sessionId: sessionId,
          status: status
        }),
      });

      const data = await response.json();

      if (data.success && status === 'success') {
        // Update inventory tracker
        if (window.inventoryTracker) {
          await window.inventoryTracker.decrementInventory(1);
        }

        // Track purchase (analytics)
        if (typeof gtag !== 'undefined') {
          gtag('event', 'purchase', {
            'event_category': 'Commerce',
            'transaction_id': sessionId,
            'value': 1
          });
        }

        // Dispatch custom event for analytics manager
        window.dispatchEvent(new CustomEvent('purchase:completed', {
          detail: {
            sessionId,
            transactionId: sessionId,
            productId: 'basic-box', // TODO: Get actual product ID
            value: 1
          }
        }));

        // Show success and redirect
        this.showSuccess('Purchase successful! Thank you for your order.');
        
        setTimeout(() => {
          window.location.href = '/order-confirmation?session=' + sessionId;
        }, 2000);

        return true;
      } else {
        this.showError('Payment processing failed. Please try again.');
        return false;
      }
    } catch (error) {
      console.error('Payment callback error:', error);
      this.showError('Error processing payment. Please contact support.');
      return false;
    }
  }
}

// Initialize checkout manager
document.addEventListener('DOMContentLoaded', () => {
  const checkoutManager = new CheckoutManager();
  
  // Store globally for access
  window.checkoutManager = checkoutManager;

  // Handle Add to Cart button clicks
  document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      
      if (button.disabled) {
        return;
      }

      const productCard = button.closest('[data-product-id]');
      if (!productCard) {
        return;
      }

      const productId = productCard.dataset.productId;

      // Disable button during checkout
      button.disabled = true;
      button.textContent = 'Processing...';

      // Initiate checkout
      const success = await checkoutManager.initiateCheckout(productId);

      // Re-enable if failed
      if (!success) {
        button.disabled = false;
        button.textContent = 'Add to Cart';
      }
    });
  });

  // Handle payment callback from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const sessionId = urlParams.get('session');
  const status = urlParams.get('status');
  
  if (sessionId && status) {
    checkoutManager.handlePaymentCallback(sessionId, status);
  }
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CheckoutManager;
}

