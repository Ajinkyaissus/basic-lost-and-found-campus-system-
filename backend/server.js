const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const itemsRouter = require('./routes/items');
const claimsRouter = require('./routes/claims');
const dashboardRouter = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend static files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// API Routes
app.use('/api/items', itemsRouter);
app.use('/api/claims', claimsRouter);
app.use('/api/dashboard', dashboardRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Online', timestamp: new Date() });
});

// Fallback for SPA routing to frontend index
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Campus Lost & Found System Server is running!`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`📂 Database: MySQL (port ${process.env.DB_PORT || 3306})`);
    console.log(`====================================================`);
});

