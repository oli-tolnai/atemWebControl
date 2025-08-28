import express from 'express';

const router = express.Router();

// Get all devices
router.get('/', (req, res) => {
  try {
    const devices = req.atemManager.getDevices();
    res.json({
      devices,
      activeDeviceId: req.atemManager.activeDeviceId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add a new device
router.post('/', async (req, res) => {
  try {
    const { id, name, ip, port } = req.body;
    
    if (!id || !name || !ip) {
      return res.status(400).json({ error: 'Missing required fields: id, name, ip' });
    }

    const device = await req.atemManager.addDevice({ id, name, ip, port });
    res.status(201).json({ message: 'Device added successfully', device: device.config });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Remove a device
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await req.atemManager.removeDevice(id);
    res.json({ message: 'Device removed successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Set active device
router.put('/:id/activate', (req, res) => {
  try {
    const { id } = req.params;
    req.atemManager.setActiveDevice(id);
    res.json({ message: 'Active device changed', activeDeviceId: id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get device state
router.get('/:id/state', (req, res) => {
  try {
    const { id } = req.params;
    const device = req.atemManager.devices.get(id);
    
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    res.json(device.state);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
