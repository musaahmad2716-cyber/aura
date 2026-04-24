const router = require('express').Router();
const Story = require('../models/Story');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/stories/feed — stories from people I follow + my own
router.get('/feed', protect, async (req, res) => {
  try {
    const stories = await Story.find({
      user: { $in: [...req.user.following, req.user._id] },
      expiresAt: { $gt: new Date() }
    }).populate('user', 'name username avatar color').sort({ createdAt: -1 });
    res.json(stories);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/stories
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { text } = req.body;
    if (!text && !req.file) return res.status(400).json({ message: 'Image or text required' });
    const story = await Story.create({
      user: req.user._id,
      image: req.file ? req.file.path : '',
      text: text || ''
    });
    const populated = await Story.findById(story._id).populate('user', 'name username avatar color');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/stories/:id/view
router.post('/:id/view', protect, async (req, res) => {
  try {
    await Story.findByIdAndUpdate(req.params.id, { $addToSet: { viewers: req.user._id } });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/stories/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) return res.status(404).json({ message: 'Not found' });
    if (story.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await story.deleteOne();
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
