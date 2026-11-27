import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import serverless from 'serverless-http';

import { connectDB } from './config/database';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import announcementRoutes from './routes/announcements';
import complaintRoutes from './routes/complaints';
import uploadRoutes from './routes/upload';
import locationRoutes from './routes/locations';
import analyticsRoutes from './routes/analytics';

const app = express();

// TEMPORARY FIX: Allow all origins for hackathon deadline
app.use(
  cors({
    origin: '*', // Allow all origins temporarily
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use(errorHandler);

// Lambda handler — serverless-http bridges API Gateway events to Express.
// DB connection is cached; connectDB() is a no-op after the first call.
const serverlessHandler = serverless(app);
export const handler = async (event: unknown, context: unknown) => {
  try {
    await connectDB();
  } catch (err) {
    console.error('DB connection failed:', err);
    // Still serve the request — health check and CORS preflight work without DB;
    // actual data routes will fail with 500 but Lambda won't hard-crash.
  }
  return serverlessHandler(event as object, context as object);
};

// Start Express server when NOT running inside AWS Lambda (e.g. Railway, local dev)
if (!process.env.AWS_LAMBDA_FUNCTION_NAME) {
  const PORT = process.env.PORT || 3000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => {
      console.error('DB connection failed:', err);
      process.exit(1);
    });
}

export default app;
