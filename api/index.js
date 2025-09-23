// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const serverless = require('serverless-http');
const cors = require('cors');
const logger = require('../lib/logger');
const proxyRoutes = require('./routes/proxy');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('../lib/swaggerConfig');

// Create an Express application
const app = express();

// Enable CORS with options from environment variables
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
}));

// Use custom logger middleware
app.use(logger);

// Middleware to parse JSON and urlencoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Swagger UI at /api-docs
// This must be defined before the proxy routes
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Root endpoint for health checks
app.get('/api', (req, res) => {
  res.send('Proxy API is running.');
});

// Mount the proxy routes
// Any routes defined in proxyRoutes will be prefixed with /api
app.use('/api', proxyRoutes);


// Export the app wrapped in serverless-http for Vercel
module.exports.handler = serverless(app);
module.exports = app;
