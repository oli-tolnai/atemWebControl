import express from 'express';

const router = express.Router();

// Set upstream keyer on/off air
router.post('/upstream/:keyerId/onair', async (req, res) => {
  try {
    const keyerId = parseInt(req.params.keyerId);
    const { onAir } = req.body;
    await req.atemManager.setUpstreamKeyerOnAir(keyerId, onAir);
    res.json({ message: 'Upstream keyer state changed', keyerId, onAir });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Set downstream keyer on/off air
router.post('/downstream/:keyerId/onair', async (req, res) => {
  try {
    const keyerId = parseInt(req.params.keyerId);
    const { onAir } = req.body;
    await req.atemManager.setDownstreamKeyerOnAir(keyerId, onAir);
    res.json({ message: 'Downstream keyer state changed', keyerId, onAir });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get keyer states
router.get('/', (req, res) => {
  try {
    const device = req.atemManager.getActiveDevice();
    if (!device || !device.state.connected) {
      return res.status(400).json({ error: 'No active ATEM device connected' });
    }
    
    const video = device.state.video || {};
    const keyers = {
      upstream: video.upstreamKeyers || {},
      downstream: video.downstreamKeyers || {}
    };
    
    res.json({ keyers });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
