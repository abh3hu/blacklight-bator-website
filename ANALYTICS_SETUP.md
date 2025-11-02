# Analytics Setup Guide

This guide explains how to set up Google Analytics tracking for the Blacklight Bator Box website.

## Overview

The analytics system tracks key metrics to measure performance against the three primary goals:
1. **Sell all 10 boxes within 48 hours** - Track purchases and inventory
2. **Capture 200+ emails pre-launch** - Track email signups
3. **Maintain 90+ second average session duration** - Track session duration

## Quick Setup

### 1. Create Google Analytics Account

1. Go to [Google Analytics](https://analytics.google.com/)
2. Sign in with your Google account
3. Click "Admin" → "Create Account"
4. Fill in account details for "Blacklight Bator Box"
5. Create a property for your website

### 2. Get Your Measurement ID

1. In Google Analytics, go to **Admin** → **Data Streams**
2. Click **Add stream** → **Web**
3. Enter your website URL
4. Copy your **Measurement ID** (format: `G-XXXXXXXXXX`)

### 3. Configure Analytics

You have three options to add your Measurement ID:

#### Option A: Environment Variable (Recommended for Production)

Set `GA_MEASUREMENT_ID` in your environment:

**Netlify:**
1. Go to **Site settings** → **Environment variables**
2. Add `GA_MEASUREMENT_ID` = `G-XXXXXXXXXX`

**Vercel:**
1. Go to **Project settings** → **Environment Variables**
2. Add `GA_MEASUREMENT_ID` = `G-XXXXXXXXXX`

**Local Development (.env file):**
```
GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

#### Option B: Inline Script (Quick Setup)

Add to `index.html` and `product.html` before the closing `</head>` tag:

```html
<script>
  window.GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
</script>
```

#### Option C: Build-time Configuration

Update `assets/js/analytics.js` directly (not recommended for production):

```javascript
const gaId = 'G-XXXXXXXXXX'; // Your Measurement ID
```

### 4. Verify Setup

1. Open your website in a browser
2. Open browser DevTools → Console
3. You should see: `[Analytics] PageView` logged
4. Check Google Analytics Real-Time reports to see your visit

## Tracked Events

### Engagement Events

| Event | Category | Action | When |
|-------|----------|--------|------|
| Email Signup | Engagement | EmailSignup | User submits email form |
| Session Duration | Engagement | SessionDuration | User leaves site |
| Session Goal Met | Goals | SessionDurationGoal | Session ≥ 90 seconds |

### Navigation Events

| Event | Category | Action | Label | When |
|-------|----------|--------|-------|------|
| Age Verification | Navigation | AgeVerification | Confirmed/Rejected | User verifies age |
| Page View | PageView | - | - | User visits page |

### Ecommerce Events

| Event | Category | Action | Label | When |
|-------|----------|--------|-------|------|
| Product View | Ecommerce | ViewItem | Product ID | User views product page |
| Add to Cart | Ecommerce | AddToCart | Product ID | User clicks Add to Cart |
| Begin Checkout | Ecommerce | BeginCheckout | Product ID | Checkout initiated |
| Purchase | Ecommerce | Purchase | Product ID | Purchase completed |

### Funnel Tracking

| Step | Event | Step Number |
|------|-------|-------------|
| Landing Page | Funnel → Step → LandingPage | 1 |
| Age Verification | Funnel → Step → AgeVerification | 2 |
| Product Page | Funnel → Step → ProductPage | 3 |
| Checkout | Funnel → Step → Checkout | 4 |
| Purchase | Funnel → Step → Purchase | 5 |

### System Events

| Event | Category | Action | When |
|-------|----------|--------|------|
| Launch Activated | System | LaunchActivated | Site launches |
| Inventory Updates | Inventory | SoldOut/LowStock | Inventory changes |

## Goals Monitoring

### Goal 1: Sell All 10 Boxes

**Track in Google Analytics:**
1. Go to **Reports** → **Monetization** → **Ecommerce purchases**
2. Filter by date range (48 hours after launch)
3. Count total purchases
4. Goal: 10 purchases

**Quick Check:**
- Query: `Ecommerce → Purchase` events
- Count purchases with `event_label = 'basic-box'`

### Goal 2: 200+ Emails Pre-Launch

**Track in Google Analytics:**
1. Go to **Reports** → **Engagement** → **Events**
2. Filter: `event_name = 'EmailSignup'`
3. Filter by date (before launch date)
4. Goal: 200+ events

**Quick Check:**
- Query: `Engagement → EmailSignup` events
- Count before December 15, 2025

### Goal 3: 90+ Second Session Duration

**Track in Google Analytics:**
1. Go to **Reports** → **Engagement** → **Events**
2. Filter: `event_name = 'SessionDuration'`
3. View average value
4. Goal: Average ≥ 90 seconds

**Quick Check:**
- Query: `Engagement → SessionDuration` average value
- Also track `Goals → SessionDurationGoal` to see how many sessions met the goal

## Custom Reports

### Conversion Funnel Report

Create a funnel visualization:
1. Go to **Explore** → **Funnel exploration**
2. Add steps:
   - Landing Page View
   - Age Verification (Confirmed)
   - Product Page View
   - Begin Checkout
   - Purchase

### Goal Progress Dashboard

Create a custom dashboard with:
1. Email Signups count (goal: 200)
2. Total Purchases (goal: 10)
3. Average Session Duration (goal: 90 seconds)
4. Conversion Rate (Purchases / Visits)

## Debug Mode

Analytics will log all events to the console when:
- Google Analytics is not configured, OR
- Running in development mode

To view events in console:
```javascript
// In browser console
window.analytics.getEvents()
```

## Privacy & Compliance

- **GDPR Compliance**: Google Analytics respects user privacy preferences
- **Cookie Consent**: Consider adding a cookie consent banner if required in your jurisdiction
- **Data Retention**: Configure data retention in Google Analytics Admin settings

## Testing

### Test Event Tracking

1. Open browser DevTools → Console
2. Perform actions (signup, view product, etc.)
3. Check console for `[Analytics]` logs
4. Check Google Analytics Real-Time reports

### Test Session Duration

1. Visit site
2. Wait 90+ seconds
3. Check console for `SessionDurationGoal` event
4. Verify in Google Analytics

### Test Funnel

1. Complete full user journey:
   - Visit landing page
   - Sign up for email
   - Click to product page
   - Verify age
   - Add to cart
   - Complete checkout
2. Verify all funnel steps tracked in Google Analytics

## Troubleshooting

### Events Not Appearing

1. Check that `GA_MEASUREMENT_ID` is set correctly
2. Verify Google Analytics script loads (check Network tab)
3. Check browser console for errors
4. Verify events in Real-Time reports (may take a few seconds)

### Session Duration Not Tracking

- Session duration is tracked on page unload
- Mobile browsers may not fire `beforeunload` - use visibility change as fallback
- Check that analytics.js loads before other scripts

### Funnel Steps Missing

- Ensure analytics.js loads first
- Verify custom events are dispatched correctly
- Check that event listeners are set up

## Advanced Configuration

### Enhanced Ecommerce

To enable enhanced ecommerce tracking, update `analytics.js` to include item details:

```javascript
trackAddToCart(productId) {
  if (typeof gtag !== 'undefined') {
    gtag('event', 'add_to_cart', {
      currency: 'USD',
      value: XX.XX, // Product price
      items: [{
        item_id: productId,
        item_name: 'Blacklight Bator Box',
        category: 'Adult Products',
        quantity: 1,
        price: XX.XX
      }]
    });
  }
}
```

### User Properties

Track user properties for better segmentation:

```javascript
gtag('set', 'user_properties', {
  age_verified: true,
  email_subscribed: true,
  has_purchased: false
});
```

## Support

For issues or questions:
1. Check Google Analytics Help: https://support.google.com/analytics
2. Review browser console for errors
3. Verify Measurement ID is correct
4. Check that scripts load in correct order

