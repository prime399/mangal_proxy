const express = require('express');
const router = express.Router();
const httpClient = require('../../lib/httpClient');
const { validateIndex, validateSearch } = require('../../lib/validate');

/**
 * A generic request handler for proxying requests to the target API.
 * It streams the response from the target API to the client.
 */
const proxyRequestHandler = async (req, res) => {
  try {
    const { method, url, headers, body } = req;

    // Remove host header as it's not needed for proxying
    delete headers.host;

    const response = await httpClient({
      method,
      url: url, // Use req.url which is relative to the mount point
      headers,
      data: body,
      responseType: 'stream', // This is important for streaming
    });

    // Pass through status code and headers from the upstream response
    res.status(response.status);
    Object.keys(response.headers).forEach((key) => {
      res.setHeader(key, response.headers[key]);
    });

    // Pipe the response stream directly to the client
    response.data.pipe(res);
  } catch (error) {
    console.error('Proxy error:', error.message);
    // Handle different types of errors (e.g., network errors, timeouts)
    if (error.response) {
      // Forward the error response from the upstream API
      res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      // The request was made but no response was received
      res.status(504).json({ message: 'Gateway Timeout' });
    } else {
      // Something happened in setting up the request that triggered an Error
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }
};

// POST endpoints
router.post('/webservices/signup.php', proxyRequestHandler);
router.post('/webservices/app_register_notify.php', proxyRequestHandler);
router.post('/webservices/insert_feedback.php', proxyRequestHandler);

// GET with Pagination (and search where noted)
router.get('/webservices/view_videos.php', validateIndex, proxyRequestHandler);
router.get('/webservices/audio_book.php', [validateIndex, validateSearch], proxyRequestHandler);
router.get('/webservices/mangalmay_webservice_select_test1.php', [validateIndex, validateSearch], proxyRequestHandler);
router.get('/webservices/get_bhajans1.php', validateIndex, proxyRequestHandler);
router.get('/webservices/get_tatvik_gunjan1.php', validateIndex, proxyRequestHandler);

// Other GET Endpoints
router.get('/webservices/like_audio_video.php', proxyRequestHandler);
router.get('/webservices/audio_search_on_date.php', proxyRequestHandler);
router.get('/masteradmin/events/json.php', proxyRequestHandler);
router.get('/webservices/push_view.php', proxyRequestHandler);
router.get('/webservices/version.php', proxyRequestHandler);
router.get('/webservices/view_videos_pdo.php', proxyRequestHandler);
router.get('/webservices/banner_ads.php', proxyRequestHandler);

module.exports = router;
