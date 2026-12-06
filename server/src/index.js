import http from 'node:http';
import { Server } from 'socket.io';
import { env } from './config/env.js';
import { createApp } from './app.js';

const app = createApp();
const server = http.createServer(app);

// Socket.IO: used later for live notifications and session/status updates.
const io = new Server(server, { cors: { origin: env.clientOrigin } });
app.set('io', io);
io.on('connection', (socket) => {
  socket.emit('welcome', { message: 'Connected to RallyRank realtime' });
});

server.listen(env.port, () => {
  console.log(`RallyRank API listening on http://localhost:${env.port}  (${env.nodeEnv})`);
});
