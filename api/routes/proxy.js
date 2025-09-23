const express = require('express');
const router = express.Router();
const httpClient = require('../../lib/httpClient');
const { validateIndex, validateSearch } = require('../../lib/validate');

// Generic proxy handler remains the same
const proxyRequestHandler = async (req, res) => {
  try {
    const { method, url, headers, body } = req;
    delete headers.host;
    const response = await httpClient({
      method,
      url: url,
      headers,
      data: body,
      responseType: 'stream',
    });
    res.status(response.status);
    Object.keys(response.headers).forEach((key) => {
      res.setHeader(key, response.headers[key]);
    });
    response.data.pipe(res);
  } catch (error) {
    console.error('Proxy error:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else if (error.request) {
      res.status(504).json({ message: 'Gateway Timeout' });
    } else {
      res.status(500).json({ message: 'Internal Server Error' });
    }
  }
};

// OpenAPI JSDoc definitions

/**
 * @swagger
 * tags:
 *   name: POST Endpoints
 *   description: Endpoints that use the POST method.
 * /webservices/signup.php:
 *   post:
 *     summary: User signup
 *     tags: [POST Endpoints]
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         required: true
 *       - in: query
 *         name: mobile
 *         schema:
 *           type: string
 *         required: true
 *       - in: query
 *         name: email
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Successful signup
 */
router.post('/webservices/signup.php', proxyRequestHandler);

/**
 * @swagger
 * /webservices/app_register_notify.php:
 *   post:
 *     summary: Register for app notifications
 *     tags: [POST Endpoints]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               token:
 *                 type: string
 *               device:
 *                 type: string
 *             required:
 *               - token
 *               - device
 *     responses:
 *       200:
 *         description: Successful registration
 */
router.post('/webservices/app_register_notify.php', proxyRequestHandler);

/**
 * @swagger
 * /webservices/insert_feedback.php:
 *   post:
 *     summary: Submit feedback
 *     tags: [POST Endpoints]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               mobile:
 *                 type: string
 *               email:
 *                 type: string
 *               comment:
 *                 type: string
 *             required:
 *               - name
 *               - mobile
 *               - email
 *               - comment
 *     responses:
 *       200:
 *         description: Feedback submitted
 */
router.post('/webservices/insert_feedback.php', proxyRequestHandler);

/**
 * @swagger
 * tags:
 *   name: GET Endpoints
 *   description: Endpoints that use the GET method.
 * /webservices/view_videos.php:
 *   get:
 *     summary: Get YouTube videos with pagination
 *     tags: [GET Endpoints]
 *     parameters:
 *       - in: query
 *         name: index
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Page index for pagination.
 *     responses:
 *       200:
 *         description: A list of videos.
 */
router.get('/webservices/view_videos.php', validateIndex, proxyRequestHandler);

/**
 * @swagger
 * /webservices/audio_book.php:
 *   get:
 *     summary: Get audio books with pagination and search
 *     tags: [GET Endpoints]
 *     parameters:
 *       - in: query
 *         name: index
 *         schema:
 *           type: integer
 *           default: 0
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A list of audio books.
 */
router.get('/webservices/audio_book.php', [validateIndex, validateSearch], proxyRequestHandler);

/**
 * @swagger
 * /webservices/mangalmay_webservice_select_test1.php:
 *   get:
 *     summary: Get Sandhya/Yog data with pagination and search
 *     tags: [GET Endpoints]
 *     parameters:
 *       - in: query
 *         name: index
 *         schema:
 *           type: integer
 *           default: 0
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sandhya/Yog data.
 */
router.get('/webservices/mangalmay_webservice_select_test1.php', [validateIndex, validateSearch], proxyRequestHandler);

/**
 * @swagger
 * /webservices/get_bhajans1.php:
 *   get:
 *     summary: Get Bhajan details with pagination
 *     tags: [GET Endpoints]
 *     parameters:
 *       - in: query
 *         name: index
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: A list of Bhajans.
 */
router.get('/webservices/get_bhajans1.php', validateIndex, proxyRequestHandler);

/**
 * @swagger
 * /webservices/get_tatvik_gunjan1.php:
 *   get:
 *     summary: Get Tatvik details with pagination
 *     tags: [GET Endpoints]
 *     parameters:
 *       - in: query
 *         name: index
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: A list of Tatvik details.
 */
router.get('/webservices/get_tatvik_gunjan1.php', validateIndex, proxyRequestHandler);

/**
 * @swagger
 * /webservices/like_audio_video.php:
 *   get:
 *     summary: Like or unlike an audio/video
 *     tags: [GET Endpoints]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [audio, video]
 *     responses:
 *       200:
 *         description: Success message.
 */
router.get('/webservices/like_audio_video.php', proxyRequestHandler);

/**
 * @swagger
 * /webservices/audio_search_on_date.php:
 *   get:
 *     summary: Search audio by date
 *     tags: [GET Endpoints]
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Audio search results.
 */
router.get('/webservices/audio_search_on_date.php', proxyRequestHandler);

/**
 * @swagger
 * /masteradmin/events/json.php:
 *   get:
 *     summary: Get events
 *     tags: [GET Endpoints]
 *     responses:
 *       200:
 *         description: A list of events.
 */
router.get('/masteradmin/events/json.php', proxyRequestHandler);

/**
 * @swagger
 * /webservices/push_view.php:
 *   get:
 *     summary: Get notifications
 *     tags: [GET Endpoints]
 *     responses:
 *       200:
 *         description: A list of notifications.
 */
router.get('/webservices/push_view.php', proxyRequestHandler);

/**
 * @swagger
 * /webservices/version.php:
 *   get:
 *     summary: Get app version
 *     tags: [GET Endpoints]
 *     responses:
 *       200:
 *         description: The application version.
 */
router.get('/webservices/version.php', proxyRequestHandler);

/**
 * @swagger
 * /webservices/view_videos_pdo.php:
 *   get:
 *     summary: Get Satsang videos
 *     tags: [GET Endpoints]
 *     responses:
 *       200:
 *         description: A list of Satsang videos.
 */
router.get('/webservices/view_videos_pdo.php', proxyRequestHandler);

/**
 * @swagger
 * /webservices/banner_ads.php:
 *   get:
 *     summary: Get advertisement banners
 *     tags: [GET Endpoints]
 *     responses:
 *       200:
 *         description: A list of advertisement banners.
 */
router.get('/webservices/banner_ads.php', proxyRequestHandler);

module.exports = router;
