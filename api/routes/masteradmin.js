const express = require('express');
const { forwardRequest } = require('../../lib/httpClient');

const router = express.Router();

/**
 * GET /masteradmin/events/json.php
 * Provides upcoming event information from the CMS.
 */
router.get('/events/json.php', async (req, res, next) => {
  try {
    await forwardRequest(req, res, { path: '/masteradmin/events/json.php', method: 'GET' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
