const { query, validationResult } = require('express-validator');

const validateIndex = [
  query('index').optional().isInt({ min: 0 }).withMessage('Index must be a non-negative integer.'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

const validateSearch = [
  query('search').optional().isString().withMessage('Search must be a string.').isLength({ min: 1, max: 50 }).withMessage('Search must be between 1 and 50 characters.'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

module.exports = {
  validateIndex,
  validateSearch,
};
