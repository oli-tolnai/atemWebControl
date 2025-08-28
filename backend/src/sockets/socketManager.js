import { Server } from 'socket.io';

class SocketManager {
  constructor(server, atemManager) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });
    
    this.atemManager = atemManager;
    this.setupEventHandlers();
    this.setupSocketHandlers();
  }

  setupEventHandlers() {
    // Listen to ATEM manager events and broadcast to clients
    this.atemManager.on('deviceConnected', (deviceId) => {
      this.io.emit('deviceConnected', deviceId);
    });

    this.atemManager.on('deviceDisconnected', (deviceId) => {
      this.io.emit('deviceDisconnected', deviceId);
    });

    this.atemManager.on('deviceError', (deviceId, error) => {
      this.io.emit('deviceError', { deviceId, error: error.message });
    });

    this.atemManager.on('deviceRemoved', (deviceId) => {
      this.io.emit('deviceRemoved', deviceId);
    });

    this.atemManager.on('activeDeviceChanged', (deviceId) => {
      this.io.emit('activeDeviceChanged', deviceId);
    });

    this.atemManager.on('stateChanged', (deviceId, state, pathToChange) => {
      this.io.emit('stateChanged', { deviceId, state, pathToChange });
    });
  }

  setupSocketHandlers() {
    this.io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      // Send current state to new client
      socket.emit('initialState', {
        devices: this.atemManager.getDevices(),
        activeDeviceId: this.atemManager.activeDeviceId
      });

      // Handle switcher commands via WebSocket
      socket.on('switcher:program', async (input) => {
        try {
          await this.atemManager.changeProgramInput(input);
          socket.emit('command:success', { type: 'program', input });
        } catch (error) {
          socket.emit('command:error', { type: 'program', error: error.message });
        }
      });

      socket.on('switcher:preview', async (input) => {
        try {
          await this.atemManager.changePreviewInput(input);
          socket.emit('command:success', { type: 'preview', input });
        } catch (error) {
          socket.emit('command:error', { type: 'preview', error: error.message });
        }
      });

      socket.on('switcher:cut', async () => {
        try {
          await this.atemManager.cut();
          socket.emit('command:success', { type: 'cut' });
        } catch (error) {
          socket.emit('command:error', { type: 'cut', error: error.message });
        }
      });

      socket.on('switcher:auto', async () => {
        try {
          await this.atemManager.autoTransition();
          socket.emit('command:success', { type: 'auto' });
        } catch (error) {
          socket.emit('command:error', { type: 'auto', error: error.message });
        }
      });

      socket.on('switcher:fadeToBlack', async () => {
        try {
          await this.atemManager.fadeToBlack();
          socket.emit('command:success', { type: 'fadeToBlack' });
        } catch (error) {
          socket.emit('command:error', { type: 'fadeToBlack', error: error.message });
        }
      });

      // Audio commands
      socket.on('audio:gain', async ({ input, gain }) => {
        try {
          await this.atemManager.setAudioMixerInputGain(input, gain);
          socket.emit('command:success', { type: 'audio:gain', input, gain });
        } catch (error) {
          socket.emit('command:error', { type: 'audio:gain', error: error.message });
        }
      });

      socket.on('audio:mixOption', async ({ input, mixOption }) => {
        try {
          await this.atemManager.setAudioMixerInputMixOption(input, mixOption);
          socket.emit('command:success', { type: 'audio:mixOption', input, mixOption });
        } catch (error) {
          socket.emit('command:error', { type: 'audio:mixOption', error: error.message });
        }
      });

      // Macro commands
      socket.on('macro:run', async (macroIndex) => {
        try {
          await this.atemManager.macroRun(macroIndex);
          socket.emit('command:success', { type: 'macro:run', macroIndex });
        } catch (error) {
          socket.emit('command:error', { type: 'macro:run', error: error.message });
        }
      });

      socket.on('macro:stop', async () => {
        try {
          await this.atemManager.macroStop();
          socket.emit('command:success', { type: 'macro:stop' });
        } catch (error) {
          socket.emit('command:error', { type: 'macro:stop', error: error.message });
        }
      });

      // Keyer commands
      socket.on('keyer:upstream', async ({ keyerId, onAir }) => {
        try {
          await this.atemManager.setUpstreamKeyerOnAir(keyerId, onAir);
          socket.emit('command:success', { type: 'keyer:upstream', keyerId, onAir });
        } catch (error) {
          socket.emit('command:error', { type: 'keyer:upstream', error: error.message });
        }
      });

      socket.on('keyer:downstream', async ({ keyerId, onAir }) => {
        try {
          await this.atemManager.setDownstreamKeyerOnAir(keyerId, onAir);
          socket.emit('command:success', { type: 'keyer:downstream', keyerId, onAir });
        } catch (error) {
          socket.emit('command:error', { type: 'keyer:downstream', error: error.message });
        }
      });

      // Device management
      socket.on('device:setActive', (deviceId) => {
        try {
          this.atemManager.setActiveDevice(deviceId);
          socket.emit('command:success', { type: 'device:setActive', deviceId });
        } catch (error) {
          socket.emit('command:error', { type: 'device:setActive', error: error.message });
        }
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
      });
    });
  }

  // Method to broadcast messages to all clients
  broadcast(event, data) {
    this.io.emit(event, data);
  }

  // Method to send message to specific client
  sendToClient(socketId, event, data) {
    this.io.to(socketId).emit(event, data);
  }
}

export default SocketManager;
