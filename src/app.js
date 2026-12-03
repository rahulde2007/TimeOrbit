import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import healthRoutes from './routes/health.routes.js';
import timeRoutes from './routes/time.routes.js';
import weatherRoutes from './routes/weather.routes.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { HttpError } from './middleware/http-error.js';

const defaultOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
];
const configuredOrigins = (process.env.CORS_ORIGINS || defaultOrigins.join(','))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter(Boolean)
  .map((host) => host.startsWith('http') ? new URL(host).origin : `https://${host}`);
const allowedOrigins = new Set([...configuredOrigins, ...vercelOrigins]);

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }

    callback(new HttpError(
      403,
      'This origin is not allowed by the API.',
      'CORS_ORIGIN_DENIED',
    ));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
  maxAge: 600,
}));
app.use(express.json({ limit: '32kb' }));

app.use('/api/health', healthRoutes);
app.use('/api/time', timeRoutes);
app.use('/api/weather', weatherRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
