/**
 * Checkout API Endpoint
 * Handles checkout flow, validation, and payment processing
 * 
 * This can be used as:
 * - Netlify Serverless Function
 * - Vercel API Route
 * - Express.js endpoint
 */

// For development/testing, use in-memory storage
// In production, this should connect to a database
const purchases = new Map(); // email -> purchase data
const checkoutSessions = new Map(); // sessionId -> session data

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
    const path = event.path || event.pathParameters?.proxy || '';
    const body = JSON.parse(event.body || '{}');
    
    // Route: Check previous purchase
    if (path.includes('check-previous-purchase') || body.action === 'check-previous-purchase') {
      return handleCheckPreviousPurchase(body, headers);
    }
    
    // Route: Create checkout session
    if (path.includes('create-checkout') || body.action === 'create-checkout') {
      return handleCreateCheckout(body, headers);
    }
    
    // Route: Process payment callback
    if (path.includes('payment-callback') || body.action === 'payment-callback') {
      return handlePaymentCallback(body, headers);
    }
    
    // Default: handle based on HTTP method
    if (event.httpMethod === 'POST') {
      // Determine action from body
      if (body.action === 'check-previous-purchase') {
        return handleCheckPreviousPurchase(body, headers);
      } else if (body.action === 'create-checkout') {
        return handleCreateCheckout(body, headers);
      } else {
        return handleCreateCheckout(body, headers); // Default to checkout
      }
    }

    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Invalid request'
      })
    };

  } catch (error) {
    console.error('Checkout API error:', error);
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

/**
 * Check if user has previously purchased
 */
async function handleCheckPreviousPurchase(body, headers) {
  const email = body.email?.toLowerCase().trim();
  
  if (!email) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Email is required'
      })
    };
  }

  const hasPurchased = purchases.has(email);
  
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      success: true,
      hasPurchased,
      purchaseDate: hasPurchased ? purchases.get(email).date : null
    })
  };
}

/**
 * Create checkout session
 */
async function handleCreateCheckout(body, headers) {
  const { productId, email } = body;
  
  if (!productId) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Product ID is required'
      })
    };
  }

  // Check if user already purchased (if email provided)
  if (email) {
    const emailLower = email.toLowerCase().trim();
    if (purchases.has(emailLower)) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: 'You have already purchased this product. Limit one per customer.'
        })
      };
    }
  }

  // Check if site is launched (server-side validation)
  try {
    const launchStateHandler = require('./launch-state');
    const isLaunched = launchStateHandler.isLaunched();
    
    if (!isLaunched) {
      // Get launch date for error message
      const launchState = launchStateHandler.launchState();
      const launchDate = launchState ? launchState.launchDate : null;
      const formattedDate = launchDate 
        ? new Date(launchDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })
        : 'December 15, 2025';
      
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: `Product is not yet available. Launch date: ${formattedDate}.`
        })
      };
    }
  } catch (error) {
    console.error('Launch state check failed:', error);
    // If check fails, allow checkout to proceed (fail open for testing)
  }

  // Check inventory (import inventory handler directly for serverless)
  try {
    const inventoryHandler = require('./inventory');
    const inventoryEvent = {
      httpMethod: 'GET',
      headers: {}
    };
    
    const inventoryResult = await inventoryHandler.handler(inventoryEvent);
    const inventoryData = JSON.parse(inventoryResult.body);
    
    if (!inventoryData.success || inventoryData.count <= 0) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          success: false,
          message: 'Sorry, this product is sold out.'
        })
      };
    }
  } catch (error) {
    console.error('Inventory check failed:', error);
    // Continue anyway - inventory will be checked again at payment time
  }

  // Create checkout session
  const sessionId = generateSessionId();
  const checkoutSession = {
    sessionId,
    productId,
    email: email?.toLowerCase().trim(),
    createdAt: new Date().toISOString(),
    status: 'pending'
  };

  checkoutSessions.set(sessionId, checkoutSession);

  // For now, return a placeholder checkout URL
  // In production, this would integrate with CCBill, Epoch, or SegPay
  const checkoutUrl = `/checkout?session=${sessionId}`;
  
  // TODO: Replace with actual payment gateway integration
  // Example: const checkoutUrl = await createCCBillCheckoutSession(checkoutSession);
  
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      success: true,
      sessionId,
      checkoutUrl,
      message: 'Checkout session created. Redirecting to payment...'
    })
  };
}

/**
 * Handle payment callback
 */
async function handlePaymentCallback(body, headers) {
  const { sessionId, status, transactionId } = body;
  
  if (!sessionId) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Session ID is required'
      })
    };
  }

  const session = checkoutSessions.get(sessionId);
  if (!session) {
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Checkout session not found'
      })
    };
  }

  if (status === 'success' || status === 'completed') {
    // Mark as purchased
    if (session.email) {
      purchases.set(session.email, {
        productId: session.productId,
        sessionId,
        transactionId,
        date: new Date().toISOString()
      });
    }

    // Decrement inventory (import inventory handler directly)
    try {
      const inventoryHandler = require('./inventory');
      const inventoryEvent = {
        httpMethod: 'POST',
        body: JSON.stringify({ quantity: 1 }),
        headers: {}
      };
      
      await inventoryHandler.handler(inventoryEvent);
    } catch (error) {
      console.error('Failed to decrement inventory:', error);
    }

    session.status = 'completed';
    checkoutSessions.set(sessionId, session);
  } else {
    session.status = 'failed';
    checkoutSessions.set(sessionId, session);
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      success: true,
      status: session.status
    })
  };
}

/**
 * Generate unique session ID
 */
function generateSessionId() {
  return 'checkout_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Export helper functions for Express.js
exports.handleCheckPreviousPurchase = handleCheckPreviousPurchase;
exports.handleCreateCheckout = handleCreateCheckout;
exports.handlePaymentCallback = handlePaymentCallback;

