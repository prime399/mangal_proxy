const express = require('express');
const { forwardRequest } = require('../../lib/httpClient');
const { normalizeInteger, normalizeSearch, requireFields, requireAtLeastOneField } = require('../../lib/validate');

const router = express.Router();

function applyIndex(req, paramName = 'index') {
  const value = normalizeInteger(req.query[paramName], { paramName });
  if (value === undefined) {
    delete req.query[paramName];
  } else {
    req.query[paramName] = value;
  }
}

function applySearch(req, paramName = 'search') {
  const value = normalizeSearch(req.query[paramName], { paramName });
  if (value === undefined) {
    delete req.query[paramName];
  } else {
    req.query[paramName] = value;
  }
}

async function proxyGet(req, res, next, path) {
  try {
    await forwardRequest(req, res, { path, method: 'GET' });
  } catch (error) {
    next(error);
  }
}

async function proxyPost(req, res, next, path) {
  try {
    await forwardRequest(req, res, { path, method: 'POST' });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /webservices/signup.php
 * Mirrors the upstream signup endpoint which expects query parameters.
 */
router.post('/signup.php', (req, res, next) => {
  try {
    const payload = { ...req.query, ...req.body };
    requireFields(payload, ['name']);
    requireAtLeastOneField(payload, ['email', 'mobile', 'mobile_no'], 'contact');
  } catch (error) {
    return next(error);
  }
  return proxyPost(req, res, next, '/webservices/signup.php');
});

/**
 * POST /webservices/app_register_notify.php
 * Registers a device for notifications (form encoded).
 */
router.post('/app_register_notify.php', (req, res, next) => {
  try {
    requireFields(req.body, ['device_id']);
    requireAtLeastOneField(req.body, ['fcm_token', 'firebase_token', 'token'], 'token');
  } catch (error) {
    return next(error);
  }
  return proxyPost(req, res, next, '/webservices/app_register_notify.php');
});

/**
 * POST /webservices/insert_feedback.php
 * Submits feedback from the user.
 */
router.post('/insert_feedback.php', (req, res, next) => {
  try {
    requireFields(req.body, ['message']);
    requireAtLeastOneField(req.body, ['mobile', 'mobile_no', 'email'], 'contact');
  } catch (error) {
    return next(error);
  }
  return proxyPost(req, res, next, '/webservices/insert_feedback.php');
});

/**
 * GET /webservices/view_videos.php
 * Lists YouTube videos with optional pagination.
 */
router.get('/view_videos.php', (req, res, next) => {
  applyIndex(req);
  return proxyGet(req, res, next, '/webservices/view_videos.php');
});

/**
 * GET /webservices/audio_book.php
 * Lists audio books, supports pagination and keyword search.
 */
router.get('/audio_book.php', (req, res, next) => {
  applyIndex(req);
  applySearch(req);
  return proxyGet(req, res, next, '/webservices/audio_book.php');
});

/**
 * GET /webservices/mangalmay_webservice_select_test1.php
 * Returns Sandhya/Yog data with pagination and search support.
 */
router.get('/mangalmay_webservice_select_test1.php', (req, res, next) => {
  applyIndex(req);
  applySearch(req);
  return proxyGet(req, res, next, '/webservices/mangalmay_webservice_select_test1.php');
});

/**
 * GET /webservices/get_bhajans1.php
 * Returns paginated bhajan details.
 */
router.get('/get_bhajans1.php', (req, res, next) => {
  applyIndex(req);
  return proxyGet(req, res, next, '/webservices/get_bhajans1.php');
});

/**
 * GET /webservices/get_tatvik_gunjan1.php
 * Returns Tatvik Gunjan details with pagination.
 */
router.get('/get_tatvik_gunjan1.php', (req, res, next) => {
  applyIndex(req);
  return proxyGet(req, res, next, '/webservices/get_tatvik_gunjan1.php');
});

/**
 * GET /webservices/like_audio_video.php
 * Toggles like/unlike for audio/video entries.
 */
router.get('/like_audio_video.php', (req, res, next) => {
  try {
    requireFields(req.query, ['id', 'type', 'status']);
  } catch (error) {
    return next(error);
  }
  return proxyGet(req, res, next, '/webservices/like_audio_video.php');
});

/**
 * GET /webservices/audio_search_on_date.php
 * Filters audio entries by date range.
 */
router.get('/audio_search_on_date.php', (req, res, next) => {
  try {
    requireFields(req.query, ['from_date', 'to_date']);
  } catch (error) {
    return next(error);
  }
  return proxyGet(req, res, next, '/webservices/audio_search_on_date.php');
});

/**
 * GET /webservices/push_view.php
 * Returns notification feed for a user.
 */
router.get('/push_view.php', (req, res, next) => proxyGet(req, res, next, '/webservices/push_view.php'));

/**
 * GET /webservices/version.php
 * Fetches the latest application version.
 */
router.get('/version.php', (req, res, next) => proxyGet(req, res, next, '/webservices/version.php'));

/**
 * GET /webservices/view_videos_pdo.php
 * Lists Satsang video content.
 */
router.get('/view_videos_pdo.php', (req, res, next) => {
  applyIndex(req);
  return proxyGet(req, res, next, '/webservices/view_videos_pdo.php');
});

/**
 * GET /webservices/banner_ads.php
 * Retrieves banner advertisements for the app.
 */
router.get('/banner_ads.php', (req, res, next) => proxyGet(req, res, next, '/webservices/banner_ads.php'));

module.exports = router;
