import express from 'express';

const router = express.Router();

// Run a macro
router.post('/run/:macroIndex', async (req, res) => {
  try {
    const macroIndex = parseInt(req.params.macroIndex);
    await req.atemManager.macroRun(macroIndex);
    res.json({ message: 'Macro executed', macroIndex });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Stop current macro
router.post('/stop', async (req, res) => {
  try {
    await req.atemManager.macroStop();
    res.json({ message: 'Macro stopped' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get macro list (from current ATEM state)
router.get('/', (req, res) => {
  try {
    const device = req.atemManager.getActiveDevice();
    if (!device || !device.state.connected) {
      return res.status(400).json({ error: 'No active ATEM device connected' });
    }
    
    const macros = device.state.macros || {};
    res.json({ macros });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
