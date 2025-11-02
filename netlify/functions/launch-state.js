/**
 * Netlify Serverless Function for Launch State API
 * This file should be placed in: netlify/functions/launch-state.js
 */

const launchStateHandler = require('../../api/launch-state');

exports.handler = launchStateHandler.handler;

