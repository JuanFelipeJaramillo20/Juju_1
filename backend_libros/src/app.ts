import express, { json, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import apiRoutes from './routes';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { requestLogger } from './middleware/requestLogger';

const app = express();

app.use(cors());
app.use(json());

app.use(requestLogger);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/v1', apiRoutes);

app.use(
  (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    const error = err as { status?: number; message?: string };
    console.error(error);
    const status = error.status || 500;
    res.status(status).json({
      message: error.message || 'Error interno del servidor',
    });

    void _next;
  },
);

export default app;
