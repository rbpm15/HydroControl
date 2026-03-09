/**
 * Hydroponic IoT Dashboard - Backend Server
 * Express + WebSocket with simulated sensor data
 */

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const HydroponicSimulator = require('./simulator');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());

// Create simulator instance
const simulator = new HydroponicSimulator();

// ========== REST API ==========

// Get current configuration
app.get('/api/config', (req, res) => {
  res.json({
    success: true,
    config: simulator.config,
    mode: simulator.mode
  });
});

// Update configuration / recipe
app.post('/api/config', (req, res) => {
  try {
    simulator.updateConfig(req.body);
    broadcastState();
    res.json({ success: true, config: simulator.config });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Manual control commands
app.post('/api/control', (req, res) => {
  try {
    simulator.handleCommand(req.body);
    broadcastState();
    res.json({ success: true, message: 'Command executed' });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Get alert history
app.get('/api/alerts', (req, res) => {
  res.json({ success: true, alerts: simulator.alerts });
});

// Acknowledge an alert
app.post('/api/alerts/:id/ack', (req, res) => {
  const alert = simulator.alerts.find(a => a.id === parseInt(req.params.id));
  if (alert) {
    alert.acknowledged = true;
    res.json({ success: true });
  } else {
    res.status(404).json({ success: false, error: 'Alert not found' });
  }
});

// Get full history data
app.get('/api/history', (req, res) => {
  res.json({ success: true, history: simulator.history });
});

// ========== WebSocket ==========

function broadcastState() {
  const snapshot = simulator.getSnapshot();
  const data = JSON.stringify(snapshot);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

wss.on('connection', (ws) => {
  console.log('🌿 Cliente WebSocket conectado');

  // Send initial state immediately
  ws.send(JSON.stringify(simulator.getSnapshot()));

  // Handle incoming commands from WebSocket too
  ws.on('message', (message) => {
    try {
      const command = JSON.parse(message);
      if (command.type === 'control') {
        simulator.handleCommand(command);
        broadcastState();
      } else if (command.type === 'config') {
        simulator.updateConfig(command.data);
        broadcastState();
      }
    } catch (err) {
      console.error('Error processing WS message:', err.message);
    }
  });

  ws.on('close', () => {
    console.log('🔌 Cliente WebSocket desconectado');
  });
});

// ========== Simulation Loop ==========

// Tick every 2 seconds and broadcast
setInterval(() => {
  simulator.tick();
  broadcastState();
}, 2000);

// ========== Start Server ==========

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`
  🌱 ══════════════════════════════════════════
  │  Hydroponic IoT Dashboard Server
  │  ──────────────────────────────────────
  │  HTTP API:    http://localhost:${PORT}
  │  WebSocket:   ws://localhost:${PORT}
  │  ──────────────────────────────────────
  │  Simulating sensor data every 2s
  🌱 ══════════════════════════════════════════
  `);
});
