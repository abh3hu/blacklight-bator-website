/**
 * Netlify Serverless Function for Checkout API
 * This file should be placed in: netlify/functions/checkout.js
 */

const checkoutHandler = require('../../api/checkout');

exports.handler = checkoutHandler.handler;

