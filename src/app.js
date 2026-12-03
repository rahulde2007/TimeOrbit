import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import alarmsRoutes from './routes/alarms.routes.js';
import healthRoutes from './routes/health.routes.js';
import preferencesRoutes from './routes/preferences.routes.js';
import remindersRoutes from './routes/reminders.routes.js';
import timeRoutes from './routes/time.routes.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { HttpError } from './middleware/http-error.js';

const defaultOrigins = [
  'http://localhost:5500',
  'http://127.0.0.1:5500',
];
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || defaultOrigins.join(','))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
);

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
app.use('/api/alarms', alarmsRoutes);
app.use('/api/reminders', remindersRoutes);
app.use('/api/preferences', preferencesRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
