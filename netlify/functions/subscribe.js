/**
 * Netlify Serverless Function for Mailchimp Integration
 * This file should be placed in: netlify/functions/subscribe.js
 */

const subscribeHandler = require('../../api/subscribe');

exports.handler = subscribeHandler.handler;

