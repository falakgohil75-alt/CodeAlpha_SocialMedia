const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
require('../models/User');

router.use(auth);
router.param('id', (req, res, next, id) =>
  isValidObjectId(id) ? next() : res.status(404).json({ message: 'Post not found' }));

const clean = v => (typeof v === 'string' ? v.trim() : '');

router.get('/', async (req, res) => {
      const { author } = req.query;
  const id = author === 'me' ? req.userId : author;
  const filter = isValidObjectId(id) ? { author: id } : {};
    
  const posts = await Post.find(filter).sort({ createdAt: -1 }).limit(50).populate('author', 'name');
  const comments = await Comment.find({ postId: { $in: posts.map(p => p._id) } })
    .populate('author', 'name');

  res.json(posts.map(p => ({
    _id: p._id,
    author: p.author?.name,
    text: p.text,
    likes: p.likes.length,
    liked: p.likes.some(id => id.equals(req.userId)),
    mine: p.author?._id.equals(req.userId),
    comments: comments.filter(c => c.postId.equals(p._id))
      .map(c => ({ author: c.author?.name,    authorId: p.author?._id, text: c.text }))

  })));
});

router.post('/', async (req, res) => {
  const text = clean(req.body?.text);
  if (!text) return res.status(400).json({ message: 'Write something first' });
  await Post.create({ author: req.userId, text });
  res.json({});
});

router.post('/:id/like', async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (post.likes.some(id => id.equals(req.userId))) post.likes.pull(req.userId);
  else post.likes.push(req.userId);
  await post.save();
  res.json({});
});

router.post('/:id/comments', async (req, res) => {
  const text = clean(req.body?.text);
  if (!text || !(await Post.exists({ _id: req.params.id })))
    return res.status(400).json({ message: 'Could not add comment' });
  await Comment.create({ postId: req.params.id, author: req.userId, text });
  res.json({});
});

router.delete('/:id', async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.userId });
  if (!post) return res.status(403).json({ message: 'Not allowed' });
  await Comment.deleteMany({ postId: post._id });
  res.json({});
});

module.exports = router;