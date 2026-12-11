import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/healthRoutes.js';
import infoRoutes from './routes/infoRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.status(200).json({
    name: 'Student Track API',
    status: 'running',
    healthEndpoint: '/api/health',
    infoEndpoint: '/api/info',
    note: 'Student records are persisted locally in the browser using localStorage.',
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/info', infoRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
