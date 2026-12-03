import { HttpError } from './http-error.js';

export function databaseError(cause) {
  return new HttpError(
    502,
    'A database operation could not be completed.',
    'DATABASE_ERROR',
    undefined,
    cause,
  );
}
