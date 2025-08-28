import express from 'express';

const router = express.Router();

// Change Program Input
router.post('/program/:input', async (req, res) => {
  try {
    const input = parseInt(req.params.input);
    await req.atemManager.changeProgramInput(input);
    res.json({ message: 'Program input changed', input });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Change Preview Input
router.post('/preview/:input', async (req, res) => {
  try {
    const input = parseInt(req.params.input);
    await req.atemManager.changePreviewInput(input);
    res.json({ message: 'Preview input changed', input });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Cut
router.post('/cut', async (req, res) => {
  try {
    await req.atemManager.cut();
    res.json({ message: 'Cut executed' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Auto Transition
router.post('/auto', async (req, res) => {
  try {
    await req.atemManager.autoTransition();
    res.json({ message: 'Auto transition executed' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Fade to Black
router.post('/fade-to-black', async (req, res) => {
  try {
    await req.atemManager.fadeToBlack();
    res.json({ message: 'Fade to black executed' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Set Transition Style
router.post('/transition-style', async (req, res) => {
  try {
    const { style } = req.body;
    await req.atemManager.setTransitionStyle(style);
    res.json({ message: 'Transition style set', style });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Set Transition Rate
router.post('/transition-rate', async (req, res) => {
  try {
    const { rate } = req.body;
    await req.atemManager.setTransitionRate(rate);
    res.json({ message: 'Transition rate set', rate });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
