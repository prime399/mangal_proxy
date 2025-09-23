const axios = require('axios');

// Create a new Axios instance with a custom configuration
const httpClient = axios.create({
  // Set the base URL for all requests made with this instance
  baseURL: process.env.BASE_URL,
  // Set a timeout of 10 seconds for all requests
  timeout: 10000,
  // Do not throw errors for status codes 4xx and 5xx.
  // We will handle these in the proxy controller.
  validateStatus: function (status) {
    return status >= 200 && status < 600; // Accept all status codes
  },
});

module.exports = httpClient;
