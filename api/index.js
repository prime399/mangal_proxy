const express = require('express');
const serverless = require('serverless-http');
const cors = require('cors');
const { requestLogger, logger } = require('../lib/logger');
const { ValidationError } = require('../lib/validate');

const webservicesRouter = require('./routes/webservices');
const masterAdminRouter = require('./routes/masteradmin');

const app = express();

const rawBodySaver = (req, res, buf) => {
  if (buf && buf.length) {
    req.rawBody = Buffer.from(buf);
  }
};

const corsOrigin = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) : ['*'];
const corsOptions = {
  origin: corsOrigin.length === 1 && corsOrigin[0] === '*' ? '*' : corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.disable('x-powered-by');
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '2mb', verify: rawBodySaver }));
app.use(express.urlencoded({ extended: true, limit: '2mb', verify: rawBodySaver }));
app.use(express.text({ limit: '2mb', type: ['text/*', 'application/xml'], verify: rawBodySaver }));
app.use(
  express.raw({
    limit: '10mb',
    type: (req) => {
      const contentType = req.headers['content-type'] || '';
      return contentType.includes('multipart/form-data') || contentType.includes('application/octet-stream');
    },
    verify: rawBodySaver,
  }),
);

app.use(requestLogger());

app.get('/', (req, res) => {
  res.json({
    name: 'Mangalmay Proxy API',
    status: 'ok',
    uptime: process.uptime(),
    baseUrl: process.env.BASE_URL || 'https://mangalmaydigital.com/mangalmay/',
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', uptime: process.uptime() });
});

app.use('/webservices', webservicesRouter);
app.use('/masteradmin', masterAdminRouter);

app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    path: req.originalUrl,
    requestId: req.id,
  });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof ValidationError) {
    res.status(err.statusCode).json({
      error: err.message,
      details: err.details,
      requestId: req.id,
    });
    return;
  }

  if (err && err.response && err.response.data) {
    const status = err.response.status || 502;
    res.status(status);
    if (typeof err.response.data.pipe === 'function') {
      err.response.data.pipe(res);
      return;
    }

    if (Buffer.isBuffer(err.response.data)) {
      res.send(err.response.data);
      return;
    }

    if (typeof err.response.data === 'object') {
      res.json(err.response.data);
      return;
    }

    res.send(String(err.response.data));
    return;
  }

  const statusCode = err.statusCode || err.status || 502;
  logger.error('proxy.error', {
    message: err.message,
    stack: err.stack,
    requestId: req.id,
  });

  res.status(statusCode).json({
    error: 'Upstream request failed',
    message: err.message,
    requestId: req.id,
  });
});

module.exports = app;
module.exports.handler = serverless(app);
