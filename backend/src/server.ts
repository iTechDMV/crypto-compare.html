import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import { rateLimit } from 'express-rate-limit';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/logger';
import { authenticate } from './middleware/auth';

// Import routes
import authRoutes from './routes/auth';
import mspRoutes from './routes/msp';
import clientRoutes from './routes/client';
import userRoutes from './routes/user';
import endpointRoutes from './routes/endpoint';
import alertRoutes from './routes/alert';
import incidentRoutes from './routes/incident';
import complianceRoutes from './routes/compliance';
import billingRoutes from './routes/billing';
import playbookRoutes from './routes/playbook';
import dashboardRoutes from './routes/dashboard';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(requestLogger);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/msp', authenticate, mspRoutes);
app.use('/api/clients', authenticate, clientRoutes);
app.use('/api/users', authenticate, userRoutes);
app.use('/api/endpoints', authenticate, endpointRoutes);
app.use('/api/alerts', authenticate, alertRoutes);
app.use('/api/incidents', authenticate, incidentRoutes);
app.use('/api/compliance', authenticate, complianceRoutes);
app.use('/api/billing', authenticate, billingRoutes);
app.use('/api/playbooks', authenticate, playbookRoutes);
app.use('/api/dashboard', authenticate, dashboardRoutes);

// Error handling
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 ThreatSignal MSP API running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
