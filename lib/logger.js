const { randomUUID } = require('crypto');

/**
 * Simple structured logger suitable for serverless execution.
 */
class Logger {
  info(message, metadata = {}) {
    console.log(JSON.stringify({ level: 'info', message, ...metadata }));
  }

  warn(message, metadata = {}) {
    console.warn(JSON.stringify({ level: 'warn', message, ...metadata }));
  }

  error(message, metadata = {}) {
    console.error(JSON.stringify({ level: 'error', message, ...metadata }));
  }
}

const logger = new Logger();

/**
 * Express middleware that attaches a request id and logs lifecycle events.
 * @returns {import('express').RequestHandler}
 */
function requestLogger() {
  return (req, res, next) => {
    const start = process.hrtime.bigint();
    const requestId = randomUUID();
    req.id = requestId;
    res.setHeader('x-request-id', requestId);

    logger.info('request.received', {
      requestId,
      method: req.method,
      path: req.originalUrl,
    });

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      logger.info('request.completed', {
        requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      });
    });

    res.on('close', () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      logger.warn('request.aborted', {
        requestId,
        method: req.method,
        path: req.originalUrl,
        statusCode: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
      });
    });

    next();
  };
}

module.exports = {
  logger,
  requestLogger,
};
