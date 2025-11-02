/**
 * Netlify Serverless Function for Inventory API
 * This file should be placed in: netlify/functions/inventory.js
 */

const inventoryHandler = require('../../api/inventory');

exports.handler = inventoryHandler.handler;

