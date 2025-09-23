const axios = require('axios');
const { logger } = require('./logger');

const DEFAULT_TIMEOUT = Number(process.env.HTTP_TIMEOUT_MS || 10000);
const MAX_RETRIES = Number(process.env.HTTP_MAX_RETRIES || 1);

const baseUrlEnv = process.env.BASE_URL || 'https://mangalmaydigital.com/mangalmay/';
const normalizedBaseUrl = baseUrlEnv.endsWith('/') ? baseUrlEnv : `${baseUrlEnv}/`;

const client = axios.create({
  baseURL: normalizedBaseUrl,
  timeout: DEFAULT_TIMEOUT,
  validateStatus: () => true,
  maxBodyLength: Infinity,
  maxContentLength: Infinity,
});

/**
 * Filters incoming headers to the subset that should be sent upstream.
 * @param {import('express').Request} req
 */
function buildUpstreamHeaders(req) {
  const headers = { ...req.headers };
  delete headers.host;
  delete headers.connection;
  delete headers['content-length'];
  delete headers['accept-encoding'];
  return headers;
}

async function requestWithRetry(config, retries) {
  let attempt = 0;
  let lastError;
  const totalAttempts = Math.max(1, retries + 1);

  while (attempt < totalAttempts) {
    try {
      return await client.request(config);
    } catch (error) {
      lastError = error;
      attempt += 1;
      const isRetryable = config.method && config.method.toUpperCase() === 'GET';
      if (!isRetryable || attempt >= totalAttempts) {
        throw error;
      }
      logger.warn('http.retry', {
        attempt,
        url: config.url,
        method: config.method,
      });
    }
  }

  throw lastError;
}

function normalizeBody(req) {
  const method = req.method.toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return undefined;
  }

  const contentType = req.headers['content-type'] || '';
  if (req.rawBody && !contentType.includes('application/json') && !contentType.includes('application/x-www-form-urlencoded')) {
    return req.rawBody;
  }

  if (contentType.includes('application/json')) {
    return Object.keys(req.body || {}).length ? req.body : undefined;
  }

  if (contentType.includes('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams();
    Object.entries(req.body || {}).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((entry) => params.append(key, entry));
      } else if (value !== undefined && value !== null) {
        params.append(key, value);
      }
    });
    return params.toString();
  }

  if (req.rawBody && req.rawBody.length) {
    return req.rawBody;
  }

  return undefined;
}

/**
 * Forwards an express request to the upstream API and pipes the response.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {Object} options
 * @param {string} options.path
 * @param {string} [options.method]
 * @param {Object} [options.params]
 */
async function forwardRequest(req, res, { path, method = req.method, params = {} }) {
  const upstreamHeaders = buildUpstreamHeaders(req);
  const data = normalizeBody(req);
  if (typeof data === 'string') {
    upstreamHeaders['content-type'] = upstreamHeaders['content-type'] || 'application/x-www-form-urlencoded';
  }

  const config = {
    url: path.startsWith('/') ? path : `/${path}`,
    method,
    params: { ...req.query, ...params },
    headers: upstreamHeaders,
    data,
    responseType: 'stream',
  };

  const retries = method.toUpperCase() === 'GET' ? MAX_RETRIES : 0;

  const response = await requestWithRetry(config, retries);

  res.status(response.status);
  const headersToForward = ['content-type', 'content-length', 'cache-control', 'content-disposition', 'etag', 'last-modified'];
  headersToForward.forEach((header) => {
    const value = response.headers[header];
    if (value) {
      res.setHeader(header, value);
    }
  });

  if (response.data && typeof response.data.pipe === 'function') {
    response.data.pipe(res);
    response.data.on('error', (error) => {
      logger.error('proxy.stream_error', { error: error.message });
      res.destroy(error);
    });
  } else if (response.data !== undefined) {
    res.send(response.data);
  } else {
    res.end();
  }
}

module.exports = {
  forwardRequest,
};
