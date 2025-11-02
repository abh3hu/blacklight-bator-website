# Mailchimp Integration Setup Guide

This guide will help you set up the Mailchimp email collection system for the Blacklight Bator Box website.

## Prerequisites

- A Mailchimp account (free tier available)
- Access to your hosting platform (Netlify, Vercel, or your own server)

## Step 1: Create a Mailchimp Account

1. Go to [mailchimp.com](https://mailchimp.com) and sign up for a free account
2. Complete the onboarding process
3. Verify your email address

## Step 2: Create an Audience/List

1. In Mailchimp dashboard, go to **Audience** → **All contacts**
2. Click **Create Audience** (or use existing)
3. Configure your audience:
   - **Audience name**: "Blacklight Bator Box Subscribers"
   - **Default "From" email**: Your email address
   - **Default "From" name**: "Blacklight Bator Box"
   - Click **Save**

## Step 3: Get Your API Key

1. Click your profile icon (top right) → **Account**
2. Go to **Extras** → **API keys**
3. Click **Create A Key**
4. Copy the API key (format: `xxxxxxxxxxxxxxxxxxxxxxxxxx-us1`)
5. **IMPORTANT**: Save this key securely - you won't be able to see it again

## Step 4: Get Your List/Audience ID

1. Go to **Audience** → **All contacts**
2. Click **Settings** → **Audience name and defaults**
3. Scroll down to find **Audience ID**
4. Copy the Audience ID (format: `xxxxxxxxxx`)

## Step 5: Get Your Server Prefix

The server prefix is the part after the dash in your API key:
- If your API key is: `abc123-us1`, then server is: `us1`
- If your API key is: `abc123-us2`, then server is: `us2`

Common values: `us1`, `us2`, `us3`, `us4`, `us5`, `us6`, `us7`, `us8`, `us9`, `us10`, `us11`, `us12`, `us13`

## Step 6: Deploy Configuration

Choose your deployment platform:

### Option A: Netlify

1. Create a `netlify.toml` file in your project root:
```toml
[build]
  functions = "netlify/functions"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200
```

2. Set environment variables in Netlify:
   - Go to **Site settings** → **Environment variables**
   - Add:
     - `MAILCHIMP_API_KEY` = your API key
     - `MAILCHIMP_LIST_ID` = your audience ID
     - `MAILCHIMP_SERVER` = your server prefix (e.g., `us1`)

3. Deploy - the function will be available at `/api/subscribe`

### Option B: Vercel

1. The `vercel.json` file is already configured
2. Set environment variables in Vercel:
   - Go to **Project settings** → **Environment Variables**
   - Add:
     - `MAILCHIMP_API_KEY` = your API key
     - `MAILCHIMP_LIST_ID` = your audience ID
     - `MAILCHIMP_SERVER` = your server prefix

3. Deploy - Vercel will automatically create the API route

### Option C: Custom Server (Express.js)

1. Install dependencies:
```bash
npm install express cors dotenv
```

2. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

3. Edit `.env` with your Mailchimp credentials:
```
MAILCHIMP_API_KEY=your_api_key_here
MAILCHIMP_LIST_ID=your_list_id_here
MAILCHIMP_SERVER=us1
PORT=3000
```

4. Run the server:
```bash
node server.js
```

5. The API will be available at `http://localhost:3000/api/subscribe`

## Step 7: Test the Integration

1. Open your website
2. Fill out the email signup form
3. Submit and check:
   - Success message appears
   - Email appears in your Mailchimp audience

## Step 8: Set Up Welcome Email (Optional)

1. In Mailchimp, go to **Automation** → **Email journeys**
2. Click **Create Journey**
3. Choose **Welcome new subscribers**
4. Design your welcome email
5. Activate the journey

## Troubleshooting

### Error: "Member Exists"
- This is normal - the user is already subscribed
- The form will show a success message

### Error: "Invalid API Key"
- Double-check your API key in environment variables
- Ensure there are no extra spaces or quotes

### Error: "Invalid List ID"
- Verify your Audience ID is correct
- Ensure the audience/list exists and is not archived

### API Returns 500 Error
- Check server logs for detailed error messages
- Verify all environment variables are set correctly
- Ensure Mailchimp account is active

### CORS Errors
- If testing locally, ensure the frontend URL matches the backend
- For production, the serverless functions handle CORS automatically

## Security Notes

- **Never commit** `.env` files or API keys to git
- Use environment variables for all sensitive data
- Mailchimp API keys should only be used server-side
- Consider rate limiting for production use

## Next Steps

Once the integration is working:
1. Test with multiple email addresses
2. Verify emails appear in Mailchimp audience
3. Set up email automation (welcome emails, launch notifications)
4. Monitor signup rate (goal: 200+ emails pre-launch)

