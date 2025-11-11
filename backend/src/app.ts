/**
 * Express application configuration
 * - Security: helmet
 * - Logging: morgan
 * - CORS: allows FRONTEND_ORIGIN and sends credentials
 * - Auth cookies: parsed/set via withCookies middleware
 * - Routes: mounted under /api
 * - Health check and error handling included
 */
import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { withCookies } from './middleware/auth';
import router from './routes';
import { env } from './config/env';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.frontendOrigin || true,
    credentials: true
  })
);
app.use(express.json());
app.use(morgan('dev'));
app.use(withCookies());

/** Health check endpoint */
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

/** API documentation (Swagger UI) */
app.use(' ', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/** Mount API routes under /api */
app.use('/api', router);

/** 404 handler for unmatched routes */
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not Found', path: req.path });
});

/** Global error handler */
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err?.status || 500;
  const message = err?.message || 'Internal Server Error';
  res.status(status).json({ error: message });
});

export default app;
