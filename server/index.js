// server/index.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');

const { PORT, FRONTEND_URL, NODE_ENV } = require('./config/constants');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const db = require('./database');
const userRoutes = require('./routes/user');
const { apiLimiter } = require('./middleware/rateLimiter');
const { firewallCheck } = require('./middleware/firewall');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorMiddleware');
const honeypotRoutes = require('./routes/honeypot');
const soarRoutes = require('./routes/soar');
const { trackNavigation } = require('./middleware/telemetry');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: true, credentials: true }
});

logger.setIo(io);

// Security Hardening
app.use(helmet());
app.set('trust proxy', 1); 

app.use(firewallCheck);
app.use('/api/', apiLimiter);
// Configure CORS: restrict in production to the configured FRONTEND_URL and allow credentials for cookie auth
const corsOptions = process.env.NODE_ENV === 'production'
  ? { origin: FRONTEND_URL, credentials: true }
  : { origin: true, credentials: true };
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use(honeypotRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/soar', soarRoutes);
app.use('/api/user', userRoutes);
app.use(trackNavigation);

app.get('/api/health', (req, res) => res.json({ success: true, status: 'NEMESIS-X_CORE_ACTIVE' }));

// Global Error Handler (Must be after routes)
app.use(errorHandler);

// Production: Serve Frontend
if (NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  // 404 handler for unmatched routes
  app.use((req, res, next) => {
    res.status(404).json({ error: 'Not Found' });
  });
}

// Background: Maintenance
setInterval(() => {
  db.run(`DELETE FROM active_sessions WHERE expires_at < NOW()`);
}, 60 * 60 * 1000);

setInterval(() => {
  db.run(`DELETE FROM firewall_rules WHERE created_at < NOW() - INTERVAL '24 hours' AND reason LIKE '%Automated%'`);
}, 12 * 60 * 60 * 1000);

server.listen(PORT, () => {
  console.log(`NEMESIS-X Secure Backend running on port ${PORT} [Mode: ${NODE_ENV}]`);
});
