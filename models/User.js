const mongoose = require('mongoose');
const userRef = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };

module.exports = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  bio: { type: String, default: '' },
  followers: [userRef],
  following: [userRef]
}));