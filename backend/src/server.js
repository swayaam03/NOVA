require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const connectDB = require('./config/db');
const { startSimulation, applyManualOverride } = require('./services/simulationService');

// Connect to database
connectDB();

const PORT = process.env.PORT || 5000;

// Create HTTP server wrapping the Express app
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
    cors: {
        origin: '*', // Adjust to specific origins in production
        methods: ['GET', 'POST']
    }
});

// Make io accessible in routes via req.app.get('io')
app.set('io', io);

// Socket connection handshakes
io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    socket.on('manualOverride', (data) => {
        // Forward to the secure simulation manager
        if (data && data.laneId && data.token) {
            applyManualOverride(data.laneId, data.token, io);
        }
    });

    socket.on('disconnect', () => {
        console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
});

// Start the real-time simulation broadcast
startSimulation(io);

// Start server on all interfaces (0.0.0.0) for LAN access
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`  Local:   http://localhost:${PORT}`);
    console.log(`  Network: http://0.0.0.0:${PORT}`);
});
