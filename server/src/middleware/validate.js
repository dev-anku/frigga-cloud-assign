import { ApiError } from '../utils/ApiError.js';

function buildValidationError(result) {
  const errors = result.error.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
  return new ApiError(400, 'Validation failed', errors);
}

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(buildValidationError(result));
    }

    req.body = result.data;
    return next();
  };
}

export function validateQuery(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return next(buildValidationError(result));
    }

    req.validatedQuery = result.data;
    return next();
  };
}
