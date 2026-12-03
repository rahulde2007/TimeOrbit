import { HttpError } from './http-error.js';

export function validate(schema, property = 'body') {
  return function validateRequest(request, response, next) {
    const result = schema.safeParse(request[property]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));

      return next(
        new HttpError(
          400,
          'Request validation failed.',
          'VALIDATION_ERROR',
          details,
        ),
      );
    }

    request[property] = result.data;
    next();
  };
}
