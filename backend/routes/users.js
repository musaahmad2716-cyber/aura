const router = require('express').Router();
const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/users/search?q=
router.get('/search', protect, async (req, res) => {
  try {
    const q = req.query.q || '';
    const users = await User.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { username: { $regex: q, $options: 'i' } }
      ],
      _id: { $ne: req.user._id }
    }).select('-password').limit(20);
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/users/suggestions
router.get('/suggestions', protect, async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id, $nin: req.user.following }
    }).select('-password').limit(8);
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/users/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password')
      .populate('followers', 'name username avatar color')
      .populate('following', 'name username avatar color');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/users/:id/posts
router.get('/:id/posts', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Not found' });
    const isMe = req.user._id.toString() === user._id.toString();
    const isFollower = user.followers.map(f => f.toString()).includes(req.user._id.toString());
    if (user.isPrivate && !isMe && !isFollower)
      return res.json([]);
    const posts = await Post.find({ user: req.params.id })
      .populate('user', 'name username avatar color')
      .populate('comments.user', 'name username avatar color')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/users/profile
router.put('/profile', protect, upload.single('avatar'), async (req, res) => {
  try {
    const { name, username, bio, isPrivate } = req.body;
    if (username && username !== req.user.username) {
      const exists = await User.findOne({ username: username.toLowerCase() });
      if (exists) return res.status(400).json({ message: 'Username taken' });
    }
    const updates = {};
    if (name) updates.name = name;
    if (username) updates.username = username.toLowerCase();
    if (bio !== undefined) updates.bio = bio;
    if (isPrivate !== undefined) updates.isPrivate = isPrivate === 'true';
    if (req.file) updates.avatar = req.file.path;
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/users/:id/follow
router.post('/:id/follow', protect, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: "Can't follow yourself" });
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });
    const isFollowing = req.user.following.map(f => f.toString()).includes(req.params.id);
    if (isFollowing) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $pull: { followers: req.user._id } });
      res.json({ following: false });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { following: req.params.id } });
      await User.findByIdAndUpdate(req.params.id, { $addToSet: { followers: req.user._id } });
      await Notification.create({ recipient: req.params.id, sender: req.user._id, type: 'follow' });
      res.json({ following: true });
    }
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/users/:id/notifications
router.get('/:id/notifications', protect, async (req, res) => {
  try {
    const notifs = await Notification.find({ recipient: req.user._id })
      .populate('sender', 'name username avatar color')
      .populate('post', 'image caption')
      .sort({ createdAt: -1 }).limit(30);
    res.json(notifs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/users/notifications/read
router.put('/notifications/read', protect, async (req, res) => {
  try {
    await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
