/**
 * Email Signup Form
 * Handles form validation and submission
 */

class EmailSignupForm {
  constructor(formElement) {
    this.form = formElement;
    this.emailInput = formElement?.querySelector('input[type="email"]');
    this.nameInput = formElement?.querySelector('input[name="firstName"]');
    this.ageCheckbox = formElement?.querySelector('input[name="ageVerification"]');
    this.submitButton = formElement?.querySelector('button[type="submit"]');
    
    this.init();
  }

  /**
   * Initialize form event listeners
   */
  init() {
    if (!this.form) return;

    // Form submission
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });

    // Real-time email validation
    if (this.emailInput) {
      this.emailInput.addEventListener('blur', () => {
        this.validateEmail();
      });

      this.emailInput.addEventListener('input', () => {
        this.clearError(this.emailInput);
      });
    }

    // Age verification requirement
    if (this.ageCheckbox) {
      this.ageCheckbox.addEventListener('change', () => {
        this.clearError(this.ageCheckbox);
      });
    }
  }

  /**
   * Validate email format
   */
  validateEmail() {
    const email = this.emailInput?.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      this.showError(this.emailInput, 'Email is required');
      return false;
    }

    if (!emailRegex.test(email)) {
      this.showError(this.emailInput, 'Please enter a valid email address');
      return false;
    }

    this.clearError(this.emailInput);
    return true;
  }

  /**
   * Validate age verification
   */
  validateAgeVerification() {
    if (!this.ageCheckbox?.checked) {
      this.showError(this.ageCheckbox, 'You must be 18+ to sign up');
      return false;
    }

    this.clearError(this.ageCheckbox);
    return true;
  }

  /**
   * Validate entire form
   */
  validateForm() {
    const isEmailValid = this.validateEmail();
    const isAgeVerified = this.validateAgeVerification();

    return isEmailValid && isAgeVerified;
  }

  /**
   * Handle form submission
   */
  async handleSubmit() {
    // Validate form
    if (!this.validateForm()) {
      return;
    }

    // Disable submit button
    if (this.submitButton) {
      this.submitButton.disabled = true;
      this.submitButton.textContent = 'Submitting...';
    }

    // Get form data
    const formData = {
      email: this.emailInput?.value.trim(),
      firstName: this.nameInput?.value.trim() || '',
      ageVerification: this.ageCheckbox?.checked || false
    };

    try {
      // Submit to API endpoint (will be implemented in Task #3)
      const response = await this.submitToAPI(formData);

      if (response.success) {
        this.showSuccess('Thanks for signing up! We\'ll notify you when the Blacklight Bator Box launches.');
        
        // Store email for checkout validation
        if (formData.email) {
          localStorage.setItem('userEmail', formData.email);
        }
        
        this.form.reset();
        
        // Track signup event (analytics)
        if (typeof gtag !== 'undefined') {
          gtag('event', 'email_signup', {
            'event_category': 'Engagement',
            'event_label': 'PreLaunch'
          });
        }
        
        // Dispatch custom event for analytics manager
        window.dispatchEvent(new CustomEvent('email:signup', {
          detail: {
            email: formData.email,
            firstName: formData.firstName
          }
        }));
      } else {
        this.showError(this.submitButton, response.message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Signup error:', error);
      this.showError(this.submitButton, 'Connection error. Please try again later.');
    } finally {
      // Re-enable submit button
      if (this.submitButton) {
        this.submitButton.disabled = false;
        this.submitButton.textContent = 'Notify Me';
      }
    }
  }

  /**
   * Submit form data to API
   * Connects to backend API endpoint which integrates with Mailchimp
   */
  async submitToAPI(formData) {
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          firstName: formData.firstName,
          ageVerification: formData.ageVerification
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle HTTP errors
        return {
          success: false,
          message: data.message || `Server error: ${response.status}`
        };
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        message: 'Connection error. Please check your internet connection and try again.'
      };
    }
  }

  /**
   * Show error message
   */
  showError(element, message) {
    // Find or create error element
    let errorElement = element.parentElement?.querySelector('.form-error');
    
    if (!errorElement) {
      errorElement = document.createElement('span');
      errorElement.className = 'form-error';
      element.parentElement?.appendChild(errorElement);
    }

    errorElement.textContent = message;
    errorElement.classList.add('active');

    // Add error styling to input
    element.classList.add('error');
    element.style.borderColor = 'var(--color-cyber-orange)';
  }

  /**
   * Clear error message
   */
  clearError(element) {
    const errorElement = element.parentElement?.querySelector('.form-error');
    if (errorElement) {
      errorElement.classList.remove('active');
    }

    element.classList.remove('error');
    element.style.borderColor = '';
  }

  /**
   * Show success message
   */
  showSuccess(message) {
    // Remove existing success message
    const existingSuccess = this.form.querySelector('.form-success');
    if (existingSuccess) {
      existingSuccess.remove();
    }

    // Create success message
    const successElement = document.createElement('div');
    successElement.className = 'form-success';
    successElement.textContent = message;
    
    this.form.appendChild(successElement);

    // Scroll to success message
    successElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

// Initialize email form when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const emailForm = document.getElementById('email-signup-form');
  if (emailForm) {
    new EmailSignupForm(emailForm);
  }
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = EmailSignupForm;
}

