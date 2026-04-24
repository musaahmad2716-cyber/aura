const router = require('express').Router();
const { Message, Conversation } = require('../models/Message');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/chat/conversations
router.get('/conversations', protect, async (req, res) => {
  try {
    const convs = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name username avatar color')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });
    res.json(convs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/chat/conversations — start or get DM
router.post('/conversations', protect, async (req, res) => {
  try {
    const { userId } = req.body;
    let conv = await Conversation.findOne({
      participants: { $all: [req.user._id, userId], $size: 2 },
      isGroup: false
    }).populate('participants', 'name username avatar color').populate('lastMessage');
    if (!conv) {
      conv = await Conversation.create({ participants: [req.user._id, userId] });
      conv = await Conversation.findById(conv._id).populate('participants', 'name username avatar color');
    }
    res.json(conv);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/chat/conversations/group
router.post('/conversations/group', protect, async (req, res) => {
  try {
    const { name, members } = req.body;
    if (!name || !members || members.length < 2)
      return res.status(400).json({ message: 'Group name and at least 2 members required' });
    const conv = await Conversation.create({
      participants: [req.user._id, ...members],
      isGroup: true,
      groupName: name,
      admins: [req.user._id]
    });
    const populated = await Conversation.findById(conv._id)
      .populate('participants', 'name username avatar color');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/chat/conversations/:id/messages
router.get('/conversations/:id/messages', protect, async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id);
    if (!conv || !conv.participants.map(p => p.toString()).includes(req.user._id.toString()))
      return res.status(403).json({ message: 'Not authorized' });
    const messages = await Message.find({ conversation: req.params.id })
      .populate('sender', 'name username avatar color')
      .sort({ createdAt: 1 }).limit(100);
    // Mark as seen
    await Message.updateMany(
      { conversation: req.params.id, sender: { $ne: req.user._id }, seen: false },
      { seen: true }
    );
    res.json(messages);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/chat/conversations/:id/messages
router.post('/conversations/:id/messages', protect, upload.single('image'), async (req, res) => {
  try {
    const conv = await Conversation.findById(req.params.id);
    if (!conv || !conv.participants.map(p => p.toString()).includes(req.user._id.toString()))
      return res.status(403).json({ message: 'Not authorized' });
    const { text } = req.body;
    if (!text && !req.file) return res.status(400).json({ message: 'Message or image required' });
    const msg = await Message.create({
      conversation: req.params.id,
      sender: req.user._id,
      text: text || '',
      image: req.file ? req.file.path : ''
    });
    await Conversation.findByIdAndUpdate(req.params.id, { lastMessage: msg._id });
    const populated = await Message.findById(msg._id).populate('sender', 'name username avatar color');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
