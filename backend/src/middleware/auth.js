import { supabaseAuthClient, createUserSupabaseClient } from '../config/supabase.js';
import { asyncHandler } from './async-handler.js';
import { HttpError } from './http-error.js';

export const requireAuth = asyncHandler(async (request, response, next) => {
  const authorization = request.get('authorization') ?? '';
  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    throw new HttpError(
      401,
      'A Supabase access token is required.',
      'UNAUTHORIZED',
    );
  }

  const accessToken = match[1];
  const { data, error } = await supabaseAuthClient.auth.getUser(accessToken);

  if (error) {
    const tokenRejected = error.status === 401 || error.status === 403;
    throw new HttpError(
      tokenRejected ? 401 : 503,
      tokenRejected
        ? 'The Supabase access token is invalid or expired.'
        : 'Supabase Auth is temporarily unavailable.',
      tokenRejected ? 'UNAUTHORIZED' : 'AUTH_SERVICE_UNAVAILABLE',
      undefined,
      error,
    );
  }

  if (!data.user) {
    throw new HttpError(
      401,
      'The Supabase access token is invalid or expired.',
      'UNAUTHORIZED',
    );
  }

  request.user = data.user;
  request.supabase = createUserSupabaseClient(accessToken);
  next();
});
