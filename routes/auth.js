const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const send = (res, user) => res.json({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  name: user.name
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (![name, email, password].every(v => typeof v === 'string' && v.trim()) || password.length < 6)
    return res.status(400).json({ message: 'All fields are required (password: min 6 characters)' });

  if (await User.findOne({ email: email.trim().toLowerCase() }))
    return res.status(400).json({ message: 'Email already registered' });

  send(res, await User.create({ name, email, password: await bcrypt.hash(password, 10) }));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = typeof email === 'string' &&
    await User.findOne({ email: email.trim().toLowerCase() });

  if (!user || typeof password !== 'string' || !(await bcrypt.compare(password, user.password)))
    return res.status(400).json({ message: 'Invalid email or password' });

  send(res, user);
});

module.exports = router;