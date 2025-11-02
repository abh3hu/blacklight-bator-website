/**
 * Inventory API Endpoint
 * Handles inventory tracking for Blacklight Bator Box
 * 
 * This can be used as:
 * - Netlify Serverless Function
 * - Vercel API Route
 * - Express.js endpoint
 */

// For development/testing, use in-memory storage
// In production, this should connect to a database
let inventoryCount = 10; // Starting inventory
const TOTAL_INVENTORY = 10;

// For Netlify/Vercel serverless functions
exports.handler = async (event, context) => {
  // Handle CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle OPTIONS request for CORS preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  try {
    if (event.httpMethod === 'GET') {
      // Get current inventory
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          count: inventoryCount,
          total: TOTAL_INVENTORY,
          soldOut: inventoryCount === 0,
          lowStock: inventoryCount <= 3
        })
      };
    }

    if (event.httpMethod === 'POST') {
      // Decrement inventory (when purchase is made)
      const body = JSON.parse(event.body || '{}');
      const quantity = body.quantity || 1;

      if (inventoryCount <= 0) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({
            success: false,
            message: 'Product is sold out'
          })
        };
      }

      if (inventoryCount < quantity) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({
            success: false,
            message: `Only ${inventoryCount} item(s) available`
          })
        };
      }

      // Decrement inventory
      inventoryCount = Math.max(0, inventoryCount - quantity);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          count: inventoryCount,
          total: TOTAL_INVENTORY,
          soldOut: inventoryCount === 0,
          lowStock: inventoryCount <= 3
        })
      };
    }

    // Method not allowed
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Method not allowed'
      })
    };

  } catch (error) {
    console.error('Inventory API error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Server error'
      })
    };
  }
};

// Helper function to reset inventory (for testing)
exports.resetInventory = (count = 10) => {
  inventoryCount = Math.max(0, Math.min(count, TOTAL_INVENTORY));
  return inventoryCount;
};

// Helper function to get current inventory
exports.getInventory = () => {
  return {
    count: inventoryCount,
    total: TOTAL_INVENTORY,
    soldOut: inventoryCount === 0,
    lowStock: inventoryCount <= 3
  };
};

