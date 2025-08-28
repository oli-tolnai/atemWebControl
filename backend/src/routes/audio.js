import express from 'express';

const router = express.Router();

// Set audio mixer input balance
router.post('/input/:input/balance', async (req, res) => {
  try {
    const input = parseInt(req.params.input);
    const { balance } = req.body;
    await req.atemManager.setAudioMixerInputBalance(input, balance);
    res.json({ message: 'Audio balance set', input, balance });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Set audio mixer input gain
router.post('/input/:input/gain', async (req, res) => {
  try {
    const input = parseInt(req.params.input);
    const { gain } = req.body;
    await req.atemManager.setAudioMixerInputGain(input, gain);
    res.json({ message: 'Audio gain set', input, gain });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Set audio mixer input mix option (ON/OFF/AFV)
router.post('/input/:input/mix-option', async (req, res) => {
  try {
    const input = parseInt(req.params.input);
    const { mixOption } = req.body;
    await req.atemManager.setAudioMixerInputMixOption(input, mixOption);
    res.json({ message: 'Audio mix option set', input, mixOption });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
