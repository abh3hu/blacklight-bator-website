# Running the Blacklight Bator Box Website Locally

There are several ways to run the website locally for testing. Choose the option that works best for you.

## Option 1: Python HTTP Server (Simplest - Recommended for Quick Testing)

No dependencies needed! Python comes pre-installed on macOS.

```bash
# From the project root directory
python3 -m http.server 8000
```

Then open your browser to: **http://localhost:8000**

**Note:** This will serve static files but the Mailchimp API (`/api/subscribe`) won't work without the backend server. Use this for testing:
- ✅ Landing page design
- ✅ Countdown timer
- ✅ Age verification modal
- ✅ Navigation
- ✅ Scroll animations
- ❌ Email signup form (will show connection error)

To stop: Press `Ctrl + C` in the terminal

---

## Option 2: Express.js Server (Full Functionality)

This runs the full backend with Mailchimp integration support.

### First Time Setup:

```bash
# Install dependencies
npm install

# Copy environment variables template
cp .env.example .env

# Edit .env file with your Mailchimp credentials (optional for now)
# You can test without Mailchimp - the form will just show connection errors
```

### Running the Server:

```bash
# Start the server
npm start
# OR
node server.js
```

The server will start on: **http://localhost:3000**

**Features:**
- ✅ All static pages work
- ✅ Email signup form works (if Mailchimp is configured)
- ✅ API endpoints available
- ✅ Proper routing

To stop: Press `Ctrl + C` in the terminal

---

## Option 3: Using npx serve (Simple Static Server)

```bash
npx serve .
```

This will start a simple static file server. Open the URL shown in your terminal (usually http://localhost:3000 or 5000).

**Note:** Like Option 1, the Mailchimp API won't work without the backend.

---

## Testing Features

### Landing Page (index.html)
- **URL:** http://localhost:8000/ or http://localhost:8000/index.html
- Test countdown timer (should count down to Dec 15, 2025)
- Test email signup form (will work with Express.js server + Mailchimp config)
- Test scroll animations on teaser images
- Test responsive design (resize browser window)

### Product Page (product.html)
- **URL:** http://localhost:8000/product.html
- **Age Verification:** Should show modal immediately when page loads
  - Click "I am 18 or older" to verify and see content
  - Click "Go back" to return to landing page
  - Verification persists (try refreshing - modal won't show again)
  - To test again, clear localStorage: Open browser console and run `localStorage.removeItem('ageVerified')`

### Testing Age Verification

**To test the age verification flow:**
1. Open product.html
2. Modal should appear automatically
3. Click "I am 18 or older" - modal disappears, content shows
4. Refresh page - modal should NOT appear (verification persisted)
5. Clear verification: Open browser console (F12 or Cmd+Option+I) and run:
   ```javascript
   localStorage.removeItem('ageVerified')
   ```
6. Refresh page - modal appears again

### Testing Email Signup

**With Express.js server:**
1. Configure Mailchimp (see MAILCHIMP_SETUP.md)
2. Fill out email form
3. Submit - should add to Mailchimp list

**Without Mailchimp (testing UI only):**
- Form validation works
- Error messages display correctly
- Form resets on successful submission (but API will fail)

---

## Browser Testing

Test in multiple browsers:
- **Chrome** (recommended)
- **Firefox**
- **Safari**
- **Mobile browsers** (use responsive design mode in desktop browsers)

### Developer Tools

Open browser developer tools (F12 or Cmd+Option+I) to:
- Check console for errors
- Test responsive design (device toolbar)
- Inspect network requests
- View localStorage (Application tab → Storage → Local Storage)

---

## Troubleshooting

### Port Already in Use

If port 8000 or 3000 is already in use:
- Python: `python3 -m http.server 8080` (use different port)
- Express: Change PORT in `.env` or edit `server.js`

### CORS Errors

If you see CORS errors, make sure you're using the Express.js server for API calls, not a simple static server.

### Mailchimp API Errors

- Check that `.env` file has correct credentials
- Verify MAILCHIMP_API_KEY, MAILCHIMP_LIST_ID, and MAILCHIMP_SERVER are set
- See MAILCHIMP_SETUP.md for detailed setup instructions

### Age Verification Not Working

- Check browser console for JavaScript errors
- Ensure `age-verification.js` is loaded in product.html
- Try clearing localStorage and refreshing

---

## Quick Start (Recommended)

For quick testing of UI/UX:

```bash
python3 -m http.server 8000
```

Open: **http://localhost:8000**

For full functionality including email signup:

```bash
npm install
npm start
```

Open: **http://localhost:3000**

