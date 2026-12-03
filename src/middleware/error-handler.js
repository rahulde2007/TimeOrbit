import { HttpError } from './http-error.js';

export function notFound(request, response, next) {
  next(new HttpError(404, 'Route not found.', 'NOT_FOUND'));
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  const parserError = error.type === 'entity.parse.failed';
  const oversizedBody = error.type === 'entity.too.large';
  const statusCode = parserError
    ? 400
    : oversizedBody
      ? 413
      : Number.isInteger(error.statusCode)
        ? error.statusCode
        : 500;
  const code = parserError
    ? 'INVALID_JSON'
    : oversizedBody
      ? 'PAYLOAD_TOO_LARGE'
      : error.code ?? 'INTERNAL_SERVER_ERROR';
  const message = parserError
    ? 'The request body must contain valid JSON.'
    : oversizedBody
      ? 'The request body is too large.'
      : statusCode >= 500
        ? 'Internal server error.'
        : error.message;

  if (statusCode >= 500) {
    console.error(error);
  }

  response.status(statusCode).json({
    error: {
      code,
      message,
      ...(error.details ? { details: error.details } : {}),
    },
  });
}
