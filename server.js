import express from 'express';
import { createBareServer } from '@tomphttp/bare-server-node';
import { createServer } from 'http';
import { uvPath } from '@titaniumnetwork-dev/ultraviolet';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

// Serve UV scripts from node_modules
app.use('/uv/', express.static(uvPath));

// Serve your static files (HTML, CSS, JS, etc.)
app.use(express.static(__dirname));

// Create bare server instance
const bare = createBareServer('/bare/');

// Create HTTP server
const server = createServer();

server.on('request', (req, res) => {
  // Route bare server requests
  if (bare.shouldRoute(req)) {
    bare.routeRequest(req, res);
  } else {
    // Handle all other requests with Express
    app(req, res);
  }
});

server.on('upgrade', (req, socket, head) => {
  // Route bare server WebSocket upgrades
  if (bare.shouldRoute(req)) {
    bare.routeUpgrade(req, socket, head);
  } else {
    socket.end();
  }
});

server.on('listening', () => {
  console.log('🚀 VOID Proxy Server running!');
  console.log(`📡 Local: http://localhost:${PORT}`);
  console.log(`🔧 Bare server: /bare/`);
  console.log(`⚡ UV scripts: /uv/`);
  console.log('');
  console.log('✨ Ready to browse!');
});

server.listen({ port: PORT });