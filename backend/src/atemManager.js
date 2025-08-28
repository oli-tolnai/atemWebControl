import { Atem } from 'atem-connection';
import EventEmitter from 'events';
import winston from 'winston';

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'atem-manager' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

class ATEMManager extends EventEmitter {
  constructor() {
    super();
    this.devices = new Map(); // Map of deviceId -> { connection, config, state }
    this.activeDeviceId = null;
  }

  /**
   * Add a new ATEM device
   * @param {Object} config - Device configuration
   * @param {string} config.id - Unique device ID
   * @param {string} config.name - Display name
   * @param {string} config.ip - IP address
   * @param {number} config.port - Port (default 9910)
   */
  async addDevice(config) {
    const { id, name, ip, port = 9910 } = config;
    
    if (this.devices.has(id)) {
      throw new Error(`Device with ID ${id} already exists`);
    }

    const atem = new Atem();
    const deviceData = {
      connection: atem,
      config: { id, name, ip, port },
      state: {
        connected: false,
        info: null,
        video: {},
        audio: {},
        media: {},
        macros: {},
        multiview: {}
      }
    };

    // Set up event listeners
    atem.on('connected', () => {
      logger.info(`ATEM ${name} (${ip}) connected`);
      deviceData.state.connected = true;
      this.emit('deviceConnected', id);
      
      // Set as active device if it's the first one
      if (!this.activeDeviceId) {
        this.activeDeviceId = id;
        this.emit('activeDeviceChanged', id);
      }
    });

    atem.on('disconnected', () => {
      logger.warn(`ATEM ${name} (${ip}) disconnected`);
      deviceData.state.connected = false;
      this.emit('deviceDisconnected', id);
    });

    atem.on('error', (error) => {
      logger.error(`ATEM ${name} (${ip}) error:`, error);
      this.emit('deviceError', id, error);
    });

    atem.on('stateChanged', (state, pathToChange) => {
      this.updateDeviceState(id, state, pathToChange);
    });

    this.devices.set(id, deviceData);

    try {
      await atem.connect(ip, port);
      logger.info(`Attempting to connect to ATEM ${name} at ${ip}:${port}`);
    } catch (error) {
      logger.error(`Failed to connect to ATEM ${name}:`, error);
      this.devices.delete(id);
      throw error;
    }

    return deviceData;
  }

  /**
   * Remove an ATEM device
   */
  async removeDevice(id) {
    const device = this.devices.get(id);
    if (!device) {
      throw new Error(`Device with ID ${id} not found`);
    }

    try {
      await device.connection.disconnect();
    } catch (error) {
      logger.warn(`Error disconnecting device ${id}:`, error);
    }

    this.devices.delete(id);

    // If this was the active device, switch to another one
    if (this.activeDeviceId === id) {
      const remainingDevices = Array.from(this.devices.keys());
      this.activeDeviceId = remainingDevices.length > 0 ? remainingDevices[0] : null;
      this.emit('activeDeviceChanged', this.activeDeviceId);
    }

    this.emit('deviceRemoved', id);
    logger.info(`Device ${id} removed`);
  }

  /**
   * Set the active device
   */
  setActiveDevice(id) {
    if (!this.devices.has(id)) {
      throw new Error(`Device with ID ${id} not found`);
    }
    
    this.activeDeviceId = id;
    this.emit('activeDeviceChanged', id);
  }

  /**
   * Get the active device
   */
  getActiveDevice() {
    return this.activeDeviceId ? this.devices.get(this.activeDeviceId) : null;
  }

  /**
   * Get all devices
   */
  getDevices() {
    const result = {};
    for (const [id, device] of this.devices) {
      result[id] = {
        config: device.config,
        state: device.state
      };
    }
    return result;
  }

  /**
   * Update device state and emit changes
   */
  updateDeviceState(deviceId, newState, pathToChange) {
    const device = this.devices.get(deviceId);
    if (!device) return;

    // Update the device state
    device.state = { ...device.state, ...newState };
    
    // Emit state change
    this.emit('stateChanged', deviceId, newState, pathToChange);
  }

  /**
   * Execute command on active device
   */
  async executeCommand(command, ...args) {
    const device = this.getActiveDevice();
    if (!device || !device.state.connected) {
      throw new Error('No active ATEM device connected');
    }

    try {
      const result = await device.connection[command](...args);
      logger.debug(`Executed command ${command} on device ${this.activeDeviceId}`);
      return result;
    } catch (error) {
      logger.error(`Failed to execute command ${command}:`, error);
      throw error;
    }
  }

  /**
   * Execute command on specific device
   */
  async executeCommandOnDevice(deviceId, command, ...args) {
    const device = this.devices.get(deviceId);
    if (!device || !device.state.connected) {
      throw new Error(`Device ${deviceId} not found or not connected`);
    }

    try {
      const result = await device.connection[command](...args);
      logger.debug(`Executed command ${command} on device ${deviceId}`);
      return result;
    } catch (error) {
      logger.error(`Failed to execute command ${command} on device ${deviceId}:`, error);
      throw error;
    }
  }

  // Switcher Commands
  async changeProgramInput(input) {
    return this.executeCommand('changeProgramInput', input);
  }

  async changePreviewInput(input) {
    return this.executeCommand('changePreviewInput', input);
  }

  async cut() {
    return this.executeCommand('cut');
  }

  async autoTransition() {
    return this.executeCommand('autoTransition');
  }

  async fadeToBlack() {
    return this.executeCommand('fadeToBlack');
  }

  async setTransitionStyle(style) {
    return this.executeCommand('setTransitionStyle', style);
  }

  async setTransitionRate(rate) {
    return this.executeCommand('setTransitionRate', rate);
  }

  // Keyer Commands
  async setUpstreamKeyerOnAir(keyerId, onAir) {
    return this.executeCommand('setUpstreamKeyerOnAir', keyerId, onAir);
  }

  async setDownstreamKeyerOnAir(keyerId, onAir) {
    return this.executeCommand('setDownstreamKeyerOnAir', keyerId, onAir);
  }

  // Audio Commands
  async setAudioMixerInputBalance(input, balance) {
    return this.executeCommand('setAudioMixerInputBalance', input, balance);
  }

  async setAudioMixerInputGain(input, gain) {
    return this.executeCommand('setAudioMixerInputGain', input, gain);
  }

  async setAudioMixerInputMixOption(input, mixOption) {
    return this.executeCommand('setAudioMixerInputMixOption', input, mixOption);
  }

  // Macro Commands
  async macroRun(macroIndex) {
    return this.executeCommand('macroRun', macroIndex);
  }

  async macroStop() {
    return this.executeCommand('macroStop');
  }

  // Media Commands
  async uploadStill(slot, data, name, description) {
    return this.executeCommand('uploadStill', slot, data, name, description);
  }

  async clearMediaPoolStill(slot) {
    return this.executeCommand('clearMediaPoolStill', slot);
  }
}

export default ATEMManager;
