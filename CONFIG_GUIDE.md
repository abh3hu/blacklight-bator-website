# Configuration Guide

This guide explains how to configure the Blacklight Bator Box website settings.

## Centralized Configuration

All site configuration is centralized in `assets/js/config.js`. Update this file to change site-wide settings.

## Launch Date

The launch date is configured in **one place**: `assets/js/config.js`

```javascript
window.SiteConfig = {
  launchDate: 'December 15, 2025 00:00:00',
  // ... other config
};
```

### To Change the Launch Date:

1. **Open** `assets/js/config.js`
2. **Update** the `launchDate` property:
   ```javascript
   launchDate: 'January 20, 2026 12:00:00',
   ```
3. **Save** the file

The change will automatically apply to:
- ✅ Countdown timer
- ✅ Launch state manager
- ✅ Server-side validation

### Server-Side Configuration

For server-side code (API endpoints), you can also set via environment variable:

```env
LAUNCH_DATE=December 15, 2025 00:00:00
```

Or use the same format in `.env` file.

## Other Configuration Options

### Inventory Settings

```javascript
inventory: {
  total: 10,           // Total number of boxes available
  startingCount: 10    // Starting inventory count
}
```

### Goals

```javascript
goals: {
  targetEmails: 200,          // Email signup goal
  targetSales: 10,             // Sales goal
  targetSessionDuration: 90    // Session duration goal (seconds)
}
```

### Product Information

```javascript
products: {
  'basic-box': {
    id: 'basic-box',
    name: 'Blacklight Bator Basic Box',
    price: null,              // Set actual price when available
    available: true
  },
  // ... other products
}
```

## Configuration Load Order

The config file (`config.js`) must load **before** other scripts:

```html
<script src="assets/js/config.js"></script>
<script src="assets/js/analytics.js"></script>
<!-- Other scripts... -->
```

This ensures `window.SiteConfig` is available to all scripts.

## Testing Launch Date Changes

To test launch functionality before the actual date:

1. **Temporarily change** launch date to a past date:
   ```javascript
   launchDate: 'January 1, 2020 00:00:00',
   ```

2. **Or use** the force launch function (in browser console):
   ```javascript
   window.forceLaunch()
   ```

3. **Remember to change back** before going live!

## Environment Variables

For production deployments, you can override the launch date using environment variables:

**Netlify:**
- Go to Site settings → Environment variables
- Add: `LAUNCH_DATE` = `December 15, 2025 00:00:00`

**Vercel:**
- Go to Project settings → Environment Variables
- Add: `LAUNCH_DATE` = `December 15, 2025 00:00:00`

**Local Development:**
- Add to `.env` file:
  ```
  LAUNCH_DATE=December 15, 2025 00:00:00
  ```

## Date Format

The launch date accepts any valid JavaScript date string format:

- `'December 15, 2025 00:00:00'`
- `'2025-12-15T00:00:00'`
- `'2025-12-15 00:00:00'`

The date is parsed as **local time** by default. To use UTC, include 'UTC' in the string or use ISO format with 'Z' suffix.

## Current Configuration

Check current configuration in browser console:

```javascript
console.log(window.SiteConfig.launchDate);
console.log(window.SiteConfig.getLaunchDate());
```

