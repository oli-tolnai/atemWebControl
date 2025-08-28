import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import winston from 'winston';

// Import our modules
import ATEMManager from './atemManager.js';
import SocketManager from './sockets/socketManager.js';

// Import routes
import devicesRouter from './routes/devices.js';
import switcherRouter from './routes/switcher.js';
import audioRouter from './routes/audio.js';
import macrosRouter from './routes/macros.js';
import mediaRouter from './routes/media.js';
import keyersRouter from './routes/keyers.js';

// Load environment variables
dotenv.config();

// Configure logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'atem-web-control' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3001;

// Initialize ATEM Manager
const atemManager = new ATEMManager();

// Initialize Socket Manager
const socketManager = new SocketManager(server, atemManager);

// Middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Add ATEM manager to request object
app.use((req, res, next) => {
  req.atemManager = atemManager;
  req.socketManager = socketManager;
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
app.use('/api/devices', devicesRouter);
app.use('/api/switcher', switcherRouter);
app.use('/api/audio', audioRouter);
app.use('/api/macros', macrosRouter);
app.use('/api/media', mediaRouter);
app.use('/api/keyers', keyersRouter);

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Shutting down gracefully...');
  
  // Close all ATEM connections
  const devices = atemManager.getDevices();
  for (const deviceId of Object.keys(devices)) {
    try {
      await atemManager.removeDevice(deviceId);
    } catch (error) {
      logger.error(`Error closing device ${deviceId}:`, error);
    }
  }
  
  // Close server
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
server.listen(PORT, () => {
  logger.info(`ATEM Web Control Backend running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Add some default devices if specified in environment
  if (process.env.DEFAULT_ATEM_IPS) {
    const ips = process.env.DEFAULT_ATEM_IPS.split(',');
    ips.forEach(async (ip, index) => {
      try {
        await atemManager.addDevice({
          id: `atem-${index + 1}`,
          name: `ATEM ${index + 1}`,
          ip: ip.trim(),
          port: 9910
        });
        logger.info(`Added default ATEM device: ${ip.trim()}`);
      } catch (error) {
        logger.error(`Failed to add default ATEM device ${ip.trim()}:`, error.message);
      }
    });
  }
});

export { app, server, atemManager, socketManager };
