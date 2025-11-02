/**
 * Product Cards Navigation
 * Makes product cards clickable and routes to individual product pages
 */

document.addEventListener('DOMContentLoaded', () => {
  // Get all product cards
  const productCards = document.querySelectorAll('.product-card[data-product-id]');
  
  productCards.forEach(card => {
    const productId = card.getAttribute('data-product-id');
    if (!productId) return;
    
    // Determine the product page URL based on product ID
    const productPages = {
      'basic-box': '/basic-box.html',
      'dick-lux': '/dick-lux.html',
      'premium': '/premium.html'
    };
    
    const productPageUrl = productPages[productId];
    if (!productPageUrl) return;
    
    // Make the entire card clickable (except the button)
    card.addEventListener('click', (e) => {
      // Don't navigate if clicking on the Add to Cart button (unless disabled)
      const addToCartBtn = card.querySelector('.add-to-cart');
      if (addToCartBtn && e.target.closest('.add-to-cart') && !addToCartBtn.disabled) {
        // Let the button handle its own click
        return;
      }
      
      // Navigate to product page
      window.location.href = productPageUrl;
    });
    
    // Add hover effect to indicate clickability
    card.style.cursor = 'pointer';
    
    // Track product card click (analytics)
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.add-to-cart')) {
        if (window.analytics) {
          window.analytics.trackEvent('Navigation', 'ProductCardClick', productId);
        }
      }
    });
  });
  
  // Also make the image container specifically clickable
  const productImages = document.querySelectorAll('.product-image-container');
  productImages.forEach(imageContainer => {
    const card = imageContainer.closest('.product-card');
    if (card) {
      const productId = card.getAttribute('data-product-id');
      if (productId) {
        imageContainer.style.cursor = 'pointer';
        imageContainer.setAttribute('role', 'button');
        imageContainer.setAttribute('aria-label', `View ${productId} product details`);
      }
    }
  });
});

