/**
 * Mailchimp Email Subscription API Endpoint
 * Handles email signups and integrates with Mailchimp
 * 
 * This can be used as:
 * - Netlify Serverless Function
 * - Vercel API Route
 * - Express.js endpoint
 */

// For Netlify/Vercel serverless functions
exports.handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    // Parse request body
    const { email, firstName, ageVerification } = JSON.parse(event.body);

    // Validate input
    if (!email || !ageVerification) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: 'Email and age verification are required'
        })
      };
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          message: 'Invalid email format'
        })
      };
    }

    // Get Mailchimp credentials from environment variables
    const MAILCHIMP_API_KEY = process.env.MAILCHIMP_API_KEY;
    const MAILCHIMP_LIST_ID = process.env.MAILCHIMP_LIST_ID;
    const MAILCHIMP_SERVER = process.env.MAILCHIMP_SERVER || 'us1'; // e.g., us1, us2, etc.

    if (!MAILCHIMP_API_KEY || !MAILCHIMP_LIST_ID) {
      console.error('Mailchimp credentials not configured');
      return {
        statusCode: 500,
        body: JSON.stringify({
          success: false,
          message: 'Server configuration error'
        })
      };
    }

    // Prepare Mailchimp subscriber data
    const subscriberData = {
      email_address: email,
      status: 'subscribed', // or 'pending' for double opt-in
      merge_fields: {
        FNAME: firstName || ''
      },
      tags: ['blacklight-bator-box', 'pre-launch']
    };

    // Add to Mailchimp audience
    // Mailchimp API uses Basic Auth: username is the API key, password can be any string
    const mailchimpUrl = `https://${MAILCHIMP_SERVER}.api.mailchimp.com/3.0/lists/${MAILCHIMP_LIST_ID}/members`;
    
    // Encode API key for Basic Auth
    const authString = Buffer.from(`apikey:${MAILCHIMP_API_KEY}`).toString('base64');
    
    const response = await fetch(mailchimpUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${authString}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(subscriberData)
    });

    const responseData = await response.json();

    if (!response.ok) {
      // Handle Mailchimp-specific errors
      if (responseData.title === 'Member Exists') {
        return {
          statusCode: 200, // Treat as success since they're already subscribed
          body: JSON.stringify({
            success: true,
            message: 'You\'re already on our list! We\'ll notify you when the Blacklight Bator Box launches.'
          })
        };
      }

      return {
        statusCode: response.status,
        body: JSON.stringify({
          success: false,
          message: responseData.detail || 'Failed to subscribe. Please try again.'
        })
      };
    }

    // Success
    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        message: 'Thanks for signing up! We\'ll notify you when the Blacklight Bator Box launches.'
      })
    };

  } catch (error) {
    console.error('Subscription error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        message: 'An error occurred. Please try again later.'
      })
    };
  }
};

