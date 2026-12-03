export class HttpError extends Error {
  constructor(statusCode, message, code, details, cause) {
    super(message, cause ? { cause } : undefined);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
