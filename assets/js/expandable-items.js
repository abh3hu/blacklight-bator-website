/**
 * Expandable Product Detail Items
 * Makes product detail items clickable with expandable cards underneath
 */

// Product item descriptions for each product type
const productItemDescriptions = {
  'basic-box': {
    'Transparent toy sleeve': {
      title: 'Transparent Toy Sleeve',
      description: 'Premium transparent sleeve designed for maximum sensation. Made from body-safe materials with a smooth, realistic texture.',
      features: ['Body-safe silicone', 'Easy to clean', 'Compatible with all lubes']
    },
    'Blacklight reactive lube': {
      title: 'Blacklight Reactive Lube',
      description: 'Premium water-based lubricant that glows under UV light. Creates an electrifying visual experience while providing smooth, comfortable lubrication.',
      features: ['UV-reactive formula', 'Long-lasting', 'Easy cleanup', 'Hypoallergenic']
    },
    'UV bulb': {
      title: 'UV Blacklight Bulb',
      description: 'High-quality UV LED bulb that illuminates UV-reactive materials. Perfect for creating an immersive blacklight experience.',
      features: ['LED technology', 'Energy efficient', 'Long lifespan', 'Standard socket size']
    },
    'Bator Balm': {
      title: 'Bator Balm',
      description: 'Premium aftercare balm designed to soothe and moisturize. Enriched with natural ingredients for the ultimate post-play care.',
      features: ['Natural ingredients', 'Fast absorption', 'Non-greasy', 'Refreshing scent']
    },
    '3D-printed Bator Heart wall art': {
      title: '3D-Printed Bator Heart Wall Art',
      description: 'Unique collectible wall art piece. 3D-printed with precision and detail, this heart design adds a distinctive touch to your space.',
      features: ['Unique design', 'Collectible item', 'Ready to hang', 'Premium materials']
    }
  },
  'dick-lux': {
    'Upgraded sleeve': {
      title: 'Upgraded Sleeve',
      description: 'Premium enhanced sleeve with advanced texture design. Provides heightened sensations with multiple stimulation zones.',
      features: ['Advanced texture', 'Multiple stimulation zones', 'Premium materials', 'Enhanced experience']
    },
    'UV lube + UV bulb': {
      title: 'UV Lube + UV Bulb Combo',
      description: 'Complete UV experience package with both reactive lubricant and professional-grade UV lighting for the ultimate blacklight session.',
      features: ['Complete UV setup', 'Professional lighting', 'Reactive formula', 'Easy to use']
    },
    'Bator Heart': {
      title: 'Bator Heart',
      description: 'Signature Bator Heart collectible. A unique piece that represents the Blacklight Bator Box brand.',
      features: ['Signature design', 'Collectible', 'Premium quality', 'Brand emblem']
    },
    'Butt plug': {
      title: 'Premium Butt Plug',
      description: 'Body-safe anal plug designed for comfort and pleasure. Features a comfortable base and smooth finish.',
      features: ['Body-safe materials', 'Comfortable design', 'Smooth finish', 'Easy to use']
    },
    'Bator Balm': {
      title: 'Bator Balm',
      description: 'Premium aftercare balm designed to soothe and moisturize. Enriched with natural ingredients for the ultimate post-play care.',
      features: ['Natural ingredients', 'Fast absorption', 'Non-greasy', 'Refreshing scent']
    },
    '"I swear it\'s not cum" shirt': {
      title: '"I Swear It\'s Not Cum" Shirt',
      description: 'Exclusive limited edition t-shirt with bold, humorous design. Made from premium cotton for comfort and style.',
      features: ['Limited edition', 'Premium cotton', 'Bold design', 'Exclusive print']
    }
  },
  'premium': {
    'Automatic stroker': {
      title: 'Automatic Stroker',
      description: 'High-tech automatic stroker with multiple speed and pattern settings. Hands-free pleasure with advanced technology.',
      features: ['Multiple settings', 'Hands-free operation', 'Advanced tech', 'Rechargeable']
    },
    'LED butt plug': {
      title: 'LED Butt Plug',
      description: 'Premium anal plug with built-in LED lighting. Features multiple color modes and brightness settings for a stunning visual experience.',
      features: ['LED lighting', 'Multiple colors', 'Remote control', 'Body-safe materials']
    },
    'Upgraded sleeve': {
      title: 'Upgraded Premium Sleeve',
      description: 'Top-tier sleeve with premium materials and advanced texture design. The ultimate in sensation and quality.',
      features: ['Premium materials', 'Advanced texture', 'Maximum sensation', 'Luxury design']
    },
    'UV lube + UV bulb': {
      title: 'UV Lube + UV Bulb Combo',
      description: 'Complete UV experience package with both reactive lubricant and professional-grade UV lighting for the ultimate blacklight session.',
      features: ['Complete UV setup', 'Professional lighting', 'Reactive formula', 'Easy to use']
    },
    'Bator Balm': {
      title: 'Bator Balm',
      description: 'Premium aftercare balm designed to soothe and moisturize. Enriched with natural ingredients for the ultimate post-play care.',
      features: ['Natural ingredients', 'Fast absorption', 'Non-greasy', 'Refreshing scent']
    },
    'Shirt + surprise "load" item': {
      title: 'Shirt + Surprise "Load" Item',
      description: 'Exclusive premium package including a limited edition shirt and a surprise special item. The ultimate collector\'s addition.',
      features: ['Exclusive package', 'Limited edition', 'Surprise item', 'Collector\'s special']
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // Determine which product page we're on
  const path = window.location.pathname;
  let productType = null;
  
  if (path.includes('basic-box')) {
    productType = 'basic-box';
  } else if (path.includes('dick-lux')) {
    productType = 'dick-lux';
  } else if (path.includes('premium')) {
    productType = 'premium';
  }
  
  if (!productType) return;
  
  const productDescriptions = productItemDescriptions[productType];
  if (!productDescriptions) return;
  
  // Get all product detail content items
  const contentItems = document.querySelectorAll('.product-detail-contents li');
  
  contentItems.forEach((item, index) => {
    const itemText = item.textContent.trim();
    const itemData = productDescriptions[itemText];
    
    if (!itemData) return;
    
    // Make item clickable
    item.classList.add('expandable-item');
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-expanded', 'false');
    
    // Create expandable card element
    const expandableCard = document.createElement('div');
    expandableCard.className = 'expandable-card';
    expandableCard.innerHTML = `
      <div class="expandable-card-content">
        <h3 class="expandable-card-title">${itemData.title}</h3>
        <p class="expandable-card-description">${itemData.description}</p>
        ${itemData.features ? `
          <ul class="expandable-card-features">
            ${itemData.features.map(feature => `<li>${feature}</li>`).join('')}
          </ul>
        ` : ''}
      </div>
    `;
    
    // Insert card after the item
    item.parentNode.insertBefore(expandableCard, item.nextSibling);
    
    // Add click handler
    const toggleCard = () => {
      const isExpanded = item.getAttribute('aria-expanded') === 'true';
      
      // Close all other cards
      document.querySelectorAll('.expandable-item').forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.setAttribute('aria-expanded', 'false');
          otherItem.classList.remove('expanded');
          const otherCard = otherItem.nextElementSibling;
          if (otherCard && otherCard.classList.contains('expandable-card')) {
            otherCard.classList.remove('expanded');
          }
        }
      });
      
      // Toggle current card
      if (isExpanded) {
        item.setAttribute('aria-expanded', 'false');
        item.classList.remove('expanded');
        expandableCard.classList.remove('expanded');
      } else {
        item.setAttribute('aria-expanded', 'true');
        item.classList.add('expanded');
        expandableCard.classList.add('expanded');
      }
    };
    
    item.addEventListener('click', toggleCard);
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleCard();
      }
    });
  });
});

