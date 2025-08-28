import express from 'express';
import multer from 'multer';
import fs from 'fs/promises';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Get media pool status
router.get('/', (req, res) => {
  try {
    const device = req.atemManager.getActiveDevice();
    if (!device || !device.state.connected) {
      return res.status(400).json({ error: 'No active ATEM device connected' });
    }
    
    const media = device.state.media || {};
    res.json({ media });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload still to media pool
router.post('/upload/:slot', upload.single('image'), async (req, res) => {
  try {
    const slot = parseInt(req.params.slot);
    const { name = 'Uploaded Image', description = '' } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    await req.atemManager.uploadStill(slot, req.file.buffer, name, description);
    res.json({ 
      message: 'Image uploaded successfully', 
      slot, 
      name, 
      description,
      size: req.file.size 
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Clear media pool slot
router.delete('/slot/:slot', async (req, res) => {
  try {
    const slot = parseInt(req.params.slot);
    await req.atemManager.clearMediaPoolStill(slot);
    res.json({ message: 'Media pool slot cleared', slot });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
