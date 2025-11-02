/**
 * Dynamic Launch Text Updater
 * Updates "Coming Dec 15" and similar text to "NOW AVAILABLE" if launch date has passed
 */

(function() {
  'use strict';

  /**
   * Check if launch date has passed
   */
  function isLaunched() {
    if (!window.SiteConfig || !window.SiteConfig.launchDate) {
      // Fallback: assume not launched if config not available
      return false;
    }

    const launchDate = new Date(window.SiteConfig.launchDate).getTime();
    const now = new Date().getTime();
    return now >= launchDate;
  }

  /**
   * Update text content
   */
  function updateText(element, launchedText, preLaunchText) {
    if (!element) return;
    
    const launched = isLaunched();
    const text = launched ? launchedText : preLaunchText;
    
    // Update text content
    if (element.textContent !== undefined) {
      element.textContent = text;
    } else if (element.innerText !== undefined) {
      element.innerText = text;
    }
    
    // Update innerHTML if needed (for elements with HTML)
    if (element.innerHTML && element.innerHTML.includes('Coming')) {
      element.innerHTML = element.innerHTML.replace(/Coming Dec 15|Coming Soon/g, text);
    }
  }

  /**
   * Update all launch-related text on the page
   */
  function updateLaunchText() {
    const launched = isLaunched();

    // Update page title
    if (document.title.includes('Coming Dec 15')) {
      document.title = document.title.replace('Coming Dec 15', launched ? 'NOW AVAILABLE' : 'Coming Dec 15');
    }

    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription && metaDescription.content.includes('Coming Dec 15')) {
      metaDescription.content = metaDescription.content.replace('Coming Dec 15', launched ? 'NOW AVAILABLE' : 'Coming Dec 15');
    }

    // Update hero tagline
    const heroTagline = document.querySelector('.hero-tagline');
    if (heroTagline && heroTagline.textContent.includes('Coming Dec 15')) {
      updateText(heroTagline, 'Get your Blacklight Bator Box — NOW AVAILABLE', 'Get your Blacklight Bator Box — Coming Dec 15');
    }

    // Update coming soon overlays
    document.querySelectorAll('.coming-soon-text').forEach(element => {
      const currentText = element.textContent.trim();
      if (currentText.includes('Coming Dec 15') || currentText.includes('Coming Soon')) {
        if (launched) {
          element.textContent = 'NOW AVAILABLE';
          // Also update parent overlay styling if needed
          const overlay = element.closest('.coming-soon-overlay');
          if (overlay) {
            overlay.classList.add('now-available');
          }
        }
      }
    });

    // Update button text
    document.querySelectorAll('.add-to-cart').forEach(button => {
      if (button.textContent.includes('Coming Soon') && !button.disabled) {
        // Only update if button is enabled (launched state)
        if (launched) {
          button.textContent = 'Add to Cart';
        }
      }
    });

    // Update product availability text in detail pages
    document.querySelectorAll('.product-detail-badge.future, .spec-item').forEach(element => {
      if (element.textContent.includes('Coming Soon') && launched) {
        element.textContent = element.textContent.replace('Coming Soon', 'NOW AVAILABLE');
        if (element.classList.contains('future')) {
          element.classList.remove('future');
          element.classList.add('available');
        }
      }
    });

    // Update footer or other static text
    const footerText = document.querySelector('.footer p');
    if (footerText && footerText.textContent.includes('2025') && launched) {
      // Footer text is fine, but we could update if needed
    }
  }

  // Run on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateLaunchText);
  } else {
    // DOM already loaded
    updateLaunchText();
  }

  // Also update when launch state changes
  window.addEventListener('launch:activated', updateLaunchText);
  window.addEventListener('countdown:launched', updateLaunchText);
})();

