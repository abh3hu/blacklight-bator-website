/**
 * Live Inventory Counter
 * Real-time inventory tracking with polling and visual updates
 */

class InventoryTracker {
  constructor(initialCount = 10, updateInterval = 30000) {
    this.count = initialCount;
    this.total = 10;
    this.elements = document.querySelectorAll('.inventory-counter');
    this.updateInterval = updateInterval; // 30 seconds default
    this.pollInterval = null;
    this.isPolling = false;
    this.lastUpdate = null;
    this.connectionStatus = 'connected'; // 'connected', 'offline', 'error'
    
    // Start polling
    this.startPolling();
    
    // Handle page visibility (pause when tab is hidden)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pausePolling();
      } else {
        this.startPolling();
      }
    });
  }

  /**
   * Start polling for inventory updates
   */
  startPolling() {
    if (this.isPolling) return;
    
    this.isPolling = true;
    
    // Update immediately
    this.updateInventory();
    
    // Set up interval polling
    this.pollInterval = setInterval(() => {
      this.updateInventory();
    }, this.updateInterval);
  }

  /**
   * Pause polling
   */
  pausePolling() {
    this.isPolling = false;
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  /**
   * Update inventory from API
   */
  async updateInventory() {
    try {
      const response = await fetch('/api/inventory', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-cache'
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const oldCount = this.count;
        this.count = data.count;
        this.total = data.total || 10;
        
        // Update connection status
        this.connectionStatus = 'connected';
        this.lastUpdate = new Date();

        // Update display if count changed
        if (oldCount !== this.count) {
          this.updateDisplay(oldCount, data);
        } else {
          // Still update to ensure UI reflects current state
          this.updateDisplay(oldCount, data);
        }
      }
    } catch (error) {
      console.error('Failed to update inventory:', error);
      this.handleConnectionError();
    }
  }

  /**
   * Update visual display
   */
  updateDisplay(oldCount, data = {}) {
    const soldOut = this.count === 0;
    const lowStock = this.count <= 3;
    const urgent = this.count <= 3;
    
    this.elements.forEach(element => {
      if (soldOut) {
        element.innerHTML = `
          <span class="inventory-sold-out">😭 Sold Out!</span>
        `;
        element.classList.add('sold-out');
        element.classList.remove('low-stock', 'urgent');
      } else {
        const urgencyClass = urgent ? ' urgent' : '';
        const lowStockClass = lowStock ? ' low-stock' : '';
        
        element.innerHTML = `
          <span class="inventory-icon">🔥</span>
          <span class="inventory-text">
            Only <span class="count${urgencyClass}">${this.count}</span> of ${this.total} boxes left!
          </span>
          ${lowStock ? '<span class="urgency-message">Almost sold out!</span>' : ''}
        `;
        
        element.className = 'inventory-counter' + lowStockClass + urgencyClass;
        element.classList.remove('sold-out');
      }

      // Add pulse animation if count decreased
      if (oldCount > this.count) {
        const countElement = element.querySelector('.count');
        if (countElement) {
          countElement.classList.add('pulse-animation');
          setTimeout(() => {
            countElement.classList.remove('pulse-animation');
          }, 2000);
        }
      }
    });

    // Update add to cart buttons if sold out
    if (soldOut) {
      document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.disabled = true;
        btn.textContent = 'Sold Out';
        btn.classList.add('sold-out');
      });
    }

    // Dispatch custom event for other integrations
    window.dispatchEvent(new CustomEvent('inventory:updated', {
      detail: {
        count: this.count,
        total: this.total,
        soldOut,
        lowStock,
        oldCount
      }
    }));
  }

  /**
   * Handle connection errors
   */
  handleConnectionError() {
    this.connectionStatus = 'error';
    
    // Show offline indicator
    this.elements.forEach(element => {
      if (!element.classList.contains('offline')) {
        element.classList.add('offline');
        const originalHTML = element.innerHTML;
        element.innerHTML = `
          ${originalHTML}
          <span class="offline-indicator" title="Unable to update inventory. Showing last known value.">⚠️</span>
        `;
      }
    });

    // Retry connection after delay
    setTimeout(() => {
      if (this.isPolling) {
        this.updateInventory();
      }
    }, this.updateInterval);
  }

  /**
   * Decrement inventory (called after successful purchase)
   */
  async decrementInventory(quantity = 1) {
    try {
      const response = await fetch('/api/inventory', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity })
      });

      const data = await response.json();

      if (data.success) {
        const oldCount = this.count;
        this.count = data.count;
        this.updateDisplay(oldCount, data);
        return true;
      } else {
        console.error('Failed to decrement inventory:', data.message);
        return false;
      }
    } catch (error) {
      console.error('Error decrementing inventory:', error);
      return false;
    }
  }

  /**
   * Get current inventory count
   */
  getCount() {
    return this.count;
  }

  /**
   * Check if sold out
   */
  isSoldOut() {
    return this.count === 0;
  }

  /**
   * Check if low stock
   */
  isLowStock() {
    return this.count <= 3;
  }

  /**
   * Destroy tracker
   */
  destroy() {
    this.pausePolling();
    this.elements = [];
  }
}

// Initialize inventory tracker when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Only initialize on product page
  if (document.querySelector('.product-page') || 
      document.querySelector('.inventory-counter')) {
    const inventoryTracker = new InventoryTracker(10, 30000); // 30 second polling
    
    // Store globally for access
    window.inventoryTracker = inventoryTracker;
  }
});

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = InventoryTracker;
}

