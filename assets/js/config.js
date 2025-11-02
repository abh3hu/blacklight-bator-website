/**
 * Site Configuration
 * Centralized configuration for launch date and other settings
 */

window.SiteConfig = {
  // Launch Date Configuration
  launchDate: 'October 1, 2025 00:00:00',
  
  // Launch date as Date object (calculated on load)
  getLaunchDate: function() {
    return new Date(this.launchDate).getTime();
  },
  
  // Launch date as ISO string (for server-side)
  getLaunchDateISO: function() {
    return new Date(this.launchDate).toISOString();
  },
  
  // Additional Configuration
  inventory: {
    total: 10,
    startingCount: 10
  },
  
  // Goals
  goals: {
    targetEmails: 200,
    targetSales: 10,
    targetSessionDuration: 90 // seconds
  },
  
  // Product Information
  products: {
    'basic-box': {
      id: 'basic-box',
      name: 'Blacklight Bator Basic Box',
      price: null, // Set when pricing is finalized
      available: true
    },
    'dick-lux': {
      id: 'dick-lux',
      name: 'Blacklight Dick-Lux Edition',
      price: null,
      available: false // Future variant
    },
    'premium': {
      id: 'premium',
      name: 'Premium Penis Pleasure Edition',
      price: null,
      available: false // Future variant
    }
  }
};

// Export for Node.js/CommonJS
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    launchDate: SiteConfig.launchDate,
    getLaunchDate: () => new Date(SiteConfig.launchDate).getTime(),
    getLaunchDateISO: () => new Date(SiteConfig.launchDate).toISOString(),
    inventory: SiteConfig.inventory,
    goals: SiteConfig.goals,
    products: SiteConfig.products
  };
}

