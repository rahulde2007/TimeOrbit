import app from '../src/app.js';

export default function handleApiRequest(request, response) {
  const requestUrl = new URL(request.url || '/', 'http://vercel.local');
  if (
    requestUrl.pathname !== '/api'
    && !requestUrl.pathname.startsWith('/api/')
  ) {
    request.url = `/api${requestUrl.pathname}${requestUrl.search}`;
  }

  return app(request, response);
}
