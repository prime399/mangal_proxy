class ValidationError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.details = details;
  }
}

function normalizeInteger(value, { minimum = 0, allowEmpty = true, paramName = 'index' } = {}) {
  if (value === undefined || value === null || value === '') {
    if (allowEmpty) return undefined;
    throw new ValidationError(`${paramName} is required.`);
  }

  const int = Number(value);
  if (!Number.isInteger(int) || int < minimum) {
    throw new ValidationError(`${paramName} must be an integer >= ${minimum}.`, { value });
  }
  return int;
}

function normalizeSearch(value, { maxLength = 100, paramName = 'search' } = {}) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const str = String(value).trim();
  if (!str.length) {
    return undefined;
  }

  if (str.length > maxLength) {
    throw new ValidationError(`${paramName} must be <= ${maxLength} characters.`, { value: str });
  }

  return str;
}

function requireFields(source = {}, fields) {
  const missing = fields.filter((field) => {
    const value = source[field];
    return value === undefined || value === null || value === '';
  });

  if (missing.length) {
    throw new ValidationError(`Missing required field(s): ${missing.join(', ')}`);
  }
}

function requireAtLeastOneField(source = {}, candidates, label = 'field') {
  const hasValue = candidates.some((field) => {
    const value = source[field];
    return value !== undefined && value !== null && value !== '';
  });

  if (!hasValue) {
    throw new ValidationError(`One of the following ${label}s is required: ${candidates.join(', ')}`);
  }
}

module.exports = {
  ValidationError,
  normalizeInteger,
  normalizeSearch,
  requireFields,
  requireAtLeastOneField,
};
