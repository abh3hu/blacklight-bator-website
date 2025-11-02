/**
 * Age Verification System
 * Handles 18+ age verification modal for product pages
 */

class AgeVerification {
  constructor() {
    this.storageKey = 'ageVerified';
    this.storageType = 'localStorage'; // 'localStorage' or 'sessionStorage'
    this.isVerified = false;
    this.modal = null;
  }

  /**
   * Initialize age verification check
   */
  init() {
    // Check if already verified
    this.isVerified = this.checkVerificationStatus();

    if (!this.isVerified) {
      this.showModal();
    }

    return this.isVerified;
  }

  /**
   * Check verification status from storage
   */
  checkVerificationStatus() {
    try {
      if (this.storageType === 'localStorage') {
        return localStorage.getItem(this.storageKey) === 'true';
      } else {
        return sessionStorage.getItem(this.storageKey) === 'true';
      }
    } catch (error) {
      console.error('Error checking age verification status:', error);
      return false;
    }
  }

  /**
   * Create and show age verification modal
   */
  showModal() {
    // Prevent body scroll
    document.body.classList.add('modal-open');

    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay age-verification-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'age-verification-title');
    overlay.setAttribute('aria-describedby', 'age-verification-message');

    // Create modal content
    overlay.innerHTML = `
      <div class="modal-content">
        <h2 id="age-verification-title" class="modal-title">Age Verification Required</h2>
        <p id="age-verification-message" class="modal-message">
          The content you are about to view is intended for adults aged 18 and over only.
        </p>
        <div class="modal-warning">
          ⚠️ By entering this site, you confirm that you are of legal age in your jurisdiction to view adult-oriented content.
        </div>
        <div class="modal-actions">
          <button id="confirm-age" class="btn btn-primary" type="button">
            I am 18 or older
          </button>
          <button id="reject-age" class="btn btn-secondary" type="button">
            Go back
          </button>
        </div>
      </div>
    `;

    // Append to body
    document.body.appendChild(overlay);
    this.modal = overlay;

    // Trigger animation
    setTimeout(() => {
      overlay.classList.add('active');
    }, 10);

    // Add event listeners
    this.attachEventListeners(overlay);

    // Trap focus within modal
    this.trapFocus(overlay);

    // Focus first button
    const confirmButton = overlay.querySelector('#confirm-age');
    if (confirmButton) {
      confirmButton.focus();
    }
  }

  /**
   * Attach event listeners to modal
   */
  attachEventListeners(overlay) {
    // Confirm age button
    const confirmButton = overlay.querySelector('#confirm-age');
    if (confirmButton) {
      confirmButton.addEventListener('click', () => {
        this.confirmAge();
      });
    }

    // Reject/go back button
    const rejectButton = overlay.querySelector('#reject-age');
    if (rejectButton) {
      rejectButton.addEventListener('click', () => {
        this.rejectAge();
      });
    }

    // Close on overlay click (outside modal content)
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        this.rejectAge();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('active')) {
        this.rejectAge();
      }
    });
  }

  /**
   * Confirm age - user is 18+
   */
  confirmAge() {
    try {
      // Save verification status
      if (this.storageType === 'localStorage') {
        localStorage.setItem(this.storageKey, 'true');
      } else {
        sessionStorage.setItem(this.storageKey, 'true');
      }

      this.isVerified = true;

      // Track verification event (analytics - Task #10)
      if (typeof gtag !== 'undefined') {
        gtag('event', 'age_verification', {
          'event_category': 'Navigation',
          'event_label': 'Confirmed'
        });
      }

      // Dispatch custom event
      window.dispatchEvent(new CustomEvent('age:verified', {
        detail: { verified: true }
      }));

      // Remove modal
      this.removeModal();
    } catch (error) {
      console.error('Error saving age verification:', error);
      // Still remove modal and allow access
      this.removeModal();
    }
  }

  /**
   * Reject age - redirect to landing page
   */
  rejectAge() {
    // Track rejection event
    if (typeof gtag !== 'undefined') {
      gtag('event', 'age_verification', {
        'event_category': 'Navigation',
        'event_label': 'Rejected'
      });
    }

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('age:rejected'));

    // Remove modal
    this.removeModal();

    // Redirect to landing page
    window.location.href = '/';
  }

  /**
   * Remove modal from DOM
   */
  removeModal() {
    if (this.modal) {
      // Fade out animation
      this.modal.classList.remove('active');
      
      setTimeout(() => {
        if (this.modal && this.modal.parentElement) {
          this.modal.parentElement.removeChild(this.modal);
        }
        this.modal = null;
        
        // Restore body scroll
        document.body.classList.remove('modal-open');
      }, 300); // Match CSS transition duration
    }
  }

  /**
   * Trap focus within modal for accessibility
   */
  trapFocus(modal) {
    const focusableElements = modal.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    });
  }

  /**
   * Clear verification status (for testing or logout)
   */
  clearVerification() {
    try {
      if (this.storageType === 'localStorage') {
        localStorage.removeItem(this.storageKey);
      } else {
        sessionStorage.removeItem(this.storageKey);
      }
      this.isVerified = false;
    } catch (error) {
      console.error('Error clearing age verification:', error);
    }
  }
}

// Initialize age verification on product page
document.addEventListener('DOMContentLoaded', () => {
  // Only run on product page
  if (window.location.pathname.includes('product.html') || 
      document.querySelector('.product-page')) {
    const ageVerification = new AgeVerification();
    
    // Initialize check
    const verified = ageVerification.init();
    
    // Store globally for access
    window.ageVerification = ageVerification;
    
    // If not verified, prevent page content from showing until verified
    if (!verified) {
      // Hide page content until verified
      const app = document.getElementById('app');
      if (app) {
        app.style.display = 'none';
      }
      
      // Show content after verification
      window.addEventListener('age:verified', () => {
        if (app) {
          app.style.display = 'block';
        }
      }, { once: true });
    }
  }
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AgeVerification;
}

