import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize } from './models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Route imports
import authRoutes from './routes/authRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import visitRoutes from './routes/visitRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration (CORS configured to allow only http://localhost:5173)
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Body parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files as static assets
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Root verification route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to SalesTrack API Server' });
});

// Register api route handlers
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/visits', visitRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Global Unhandled Error Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Exception:', err);
  return res.status(500).json({
    message: err.message || 'Internal Server Error'
  });
});

// Database authentication and start listen
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Sequelize MySQL connection established successfully.');
    
    // Automatically sync models to MySQL tables (auto-sync schema)
    await sequelize.sync({ alter: true });
    console.log('Database tables synchronized successfully.');
    
    app.listen(PORT, () => {
      console.log(`SalesTrack server successfully started on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to establish database connection:', error);
    process.exit(1);
  }
}

startServer();
