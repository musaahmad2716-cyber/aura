const router = require('express').Router();
const Post = require('../models/Post');
const User = require('../models/User');
const Notification = require('../models/Notification');
const protect = require('../middleware/auth');
const upload = require('../middleware/upload');

const populatePost = (q) => q
  .populate('user', 'name username avatar color')
  .populate('comments.user', 'name username avatar color');

// GET /api/posts/feed
router.get('/feed', protect, async (req, res) => {
  try {
    const posts = await populatePost(
      Post.find({ user: { $in: [...req.user.following, req.user._id] } })
        .sort({ createdAt: -1 }).limit(40)
    );
    res.json(posts);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/posts/explore
router.get('/explore', protect, async (req, res) => {
  try {
    const posts = await populatePost(
      Post.find().sort({ createdAt: -1 }).limit(60)
    );
    res.json(posts);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/posts
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { caption } = req.body;
    if (!caption && !req.file) return res.status(400).json({ message: 'Caption or image required' });
    const post = await Post.create({
      user: req.user._id,
      caption: caption || '',
      image: req.file ? req.file.path : ''
    });
    const populated = await populatePost(Post.findById(post._id));
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/posts/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    await post.deleteOne();
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/posts/:id/like
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const liked = post.likes.map(l => l.toString()).includes(req.user._id.toString());
    if (liked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.push(req.user._id);
      if (post.user.toString() !== req.user._id.toString()) {
        await Notification.create({ recipient: post.user, sender: req.user._id, type: 'like', post: post._id });
      }
    }
    await post.save();
    res.json({ liked: !liked, likes: post.likes.length });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/posts/:id/comment
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text required' });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    post.comments.push({ user: req.user._id, text });
    await post.save();
    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({ recipient: post.user, sender: req.user._id, type: 'comment', post: post._id });
    }
    const updated = await populatePost(Post.findById(post._id));
    res.json(updated.comments[updated.comments.length - 1]);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/posts/:id/comment/:commentId
router.delete('/:id/comment/:commentId', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Not found' });
    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    if (comment.user.toString() !== req.user._id.toString() && post.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    comment.deleteOne();
    await post.save();
    res.json({ ok: true });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
