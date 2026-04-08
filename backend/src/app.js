const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const mlRoutes = require('./routes/mlRoutes');
const ambulanceRoutes = require('./routes/ambulanceRoutes');
const adminRoutes = require('./routes/adminRoutes');
const laneRoutes = require('./routes/laneRoutes');
const missionRoutes = require('./routes/missionRoutes');
const simulationRoutes = require('./routes/simulationRoutes');
const requestRoutes = require('./routes/requestRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const dispatchRoutes = require('./routes/dispatchRoutes');
const challanRoutes = require('./routes/challanRoutes');
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ limit: '100mb', extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/ambulance', ambulanceRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/lane', laneRoutes);
app.use('/api/simulate', simulationRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/request', requestRoutes); // alias for singular requests
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/dispatch', dispatchRoutes);
app.use('/api/challans', challanRoutes);



// Root route
app.get('/', (req, res) => {
    res.send('NOVA Traffic Management System API is running...');
});

// Generic Error Handler (can be expanded later)
app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
});

module.exports = app;
