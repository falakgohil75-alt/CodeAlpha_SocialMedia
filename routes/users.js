const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const auth = require('../middleware/auth');
const User = require('../models/User');

router.use(auth);
router.param('id', (req, res, next, id) => {
  if (id === 'me') req.params.id = req.userId;
  isValidObjectId(req.params.id) ? next() : res.status(404).json({ message: 'User not found' });
});

router.get('/', async (req, res) => {
  res.json(await User.find({ _id: { $ne: req.userId } }).select('name').limit(50));
});

router.put('/me', async (req, res) => {
  const bio = typeof req.body?.bio === 'string' ? req.body.bio.trim().slice(0, 200) : '';
  await User.updateOne({ _id: req.userId }, { bio });
  res.json({});
});

router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('name bio followers following')
    .populate('followers following', 'name');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({
    _id: user._id,
    name: user.name,
    bio: user.bio,
    followers: user.followers,
    following: user.following,
    isMe: user._id.equals(req.userId),
    isFollowing: user.followers.some(f => f._id.equals(req.userId))
  });
});

router.post('/:id/follow', async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target || target._id.equals(req.userId))
    return res.status(400).json({ message: 'Cannot follow this user' });

  const op = target.followers.some(id => id.equals(req.userId)) ? '$pull' : '$addToSet';
  await User.updateOne({ _id: target._id }, { [op]: { followers: req.userId } });
  await User.updateOne({ _id: req.userId }, { [op]: { following: target._id } });
  res.json({});
});

module.exports = router;