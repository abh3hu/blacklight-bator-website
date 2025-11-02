/**
 * Express.js Server for Mailchimp Integration
 * Development server option
 * 
 * To run: npm install express dotenv && node server.js
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const subscribeHandler = require('./api/subscribe');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// API Routes
app.post('/api/subscribe', async (req, res) => {
  // Convert Express request to Netlify/Vercel format
  const event = {
    httpMethod: 'POST',
    body: JSON.stringify(req.body)
  };
  
  const result = await subscribeHandler.handler(event);
  
  res.status(result.statusCode).json(JSON.parse(result.body));
});

// Inventory API
app.get('/api/inventory', async (req, res) => {
  const inventoryHandler = require('./api/inventory');
  const event = {
    httpMethod: 'GET',
    headers: req.headers
  };
  
  const result = await inventoryHandler.handler(event);
  
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.post('/api/inventory', async (req, res) => {
  const inventoryHandler = require('./api/inventory');
  const event = {
    httpMethod: 'POST',
    body: JSON.stringify(req.body),
    headers: req.headers
  };
  
  const result = await inventoryHandler.handler(event);
  
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.options('/api/inventory', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.sendStatus(200);
});

// Checkout API
const checkoutHandler = require('./api/checkout');

app.post('/api/checkout', async (req, res) => {
  const event = {
    httpMethod: 'POST',
    body: JSON.stringify(req.body),
    headers: req.headers,
    path: req.path
  };
  
  const result = await checkoutHandler.handler(event);
  
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.options('/api/checkout', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.sendStatus(200);
});

// Launch State API
const launchStateHandler = require('./api/launch-state');

app.get('/api/launch-state', async (req, res) => {
  const event = {
    httpMethod: 'GET',
    headers: req.headers
  };
  
  const result = await launchStateHandler.handler(event);
  
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.post('/api/launch-state', async (req, res) => {
  const event = {
    httpMethod: 'POST',
    body: JSON.stringify(req.body),
    headers: req.headers
  };
  
  const result = await launchStateHandler.handler(event);
  
  res.status(result.statusCode).json(JSON.parse(result.body));
});

app.options('/api/launch-state', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.sendStatus(200);
});

// Serve static files
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, req.path === '/' ? 'index.html' : req.path));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Make sure to set MAILCHIMP_API_KEY and MAILCHIMP_LIST_ID environment variables`);
});

