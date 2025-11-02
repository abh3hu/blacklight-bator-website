/**
 * Launch State API Endpoint
 * Handles launch state management and validation
 * 
 * This can be used as:
 * - Netlify Serverless Function
 * - Vercel API Route
 * - Express.js endpoint
 */

// Import config (try to use shared config if available)
let launchDateString = 'December 15, 2025 00:00:00';

// Try to get from environment variable, otherwise use default
if (process.env.LAUNCH_DATE) {
  launchDateString = process.env.LAUNCH_DATE;
}

// Launch state (in production, this should be in a database)
let launchState = {
  isLaunched: false,
  launchDate: new Date(launchDateString).toISOString(),
  launchTime: null
};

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
      // Get current launch state
      const launchDate = new Date(launchState.launchDate).getTime();
      const now = new Date().getTime();
      const timeRemaining = launchDate - now;

      // Auto-enable if launch date has passed
      if (!launchState.isLaunched && timeRemaining <= 0) {
        launchState.isLaunched = true;
        launchState.launchTime = new Date().toISOString();
      }

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          success: true,
          isLaunched: launchState.isLaunched,
          launchDate: launchState.launchDate,
          launchTime: launchState.launchTime,
          timeRemaining: Math.max(0, timeRemaining)
        })
      };
    }

    if (event.httpMethod === 'POST') {
      // Update launch state (only allow setting to true, not false)
      const body = JSON.parse(event.body || '{}');

      if (body.isLaunched === true) {
        // Verify launch date has passed before allowing manual launch
        const launchDate = new Date(launchState.launchDate).getTime();
        const now = new Date().getTime();

        // Allow manual launch only if launch date has passed OR if explicitly authorized (for testing)
        if (now >= launchDate || body.force === true) {
          launchState.isLaunched = true;
          launchState.launchTime = body.launchTime || new Date().toISOString();

          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
              success: true,
              isLaunched: true,
              message: 'Launch state updated'
            })
          };
        } else {
          return {
            statusCode: 400,
            headers,
            body: JSON.stringify({
              success: false,
              message: 'Launch date has not been reached yet'
            })
          };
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
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        success: false,
        message: 'Method not allowed'
      })
    };

  } catch (error) {
    console.error('Launch state API error:', error);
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

// Helper function to check if launched
exports.isLaunched = () => {
  const launchDate = new Date(launchState.launchDate).getTime();
  const now = new Date().getTime();
  
  if (!launchState.isLaunched && now >= launchDate) {
    launchState.isLaunched = true;
    launchState.launchTime = new Date().toISOString();
  }
  
  return launchState.isLaunched;
};

// Expose launch state for access
exports.launchState = () => launchState;

// Helper function to reset launch state (for testing)
exports.resetLaunchState = () => {
  launchState = {
    isLaunched: false,
    launchDate: new Date(launchDateString).toISOString(),
    launchTime: null
  };
  return launchState;
};

