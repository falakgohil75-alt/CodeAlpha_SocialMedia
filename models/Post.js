const mongoose = require('mongoose');
const userRef = { type: mongoose.Schema.Types.ObjectId, ref: 'User' };

module.exports = mongoose.model('Post', new mongoose.Schema({
  author: userRef,
  text: { type: String, required: true },
  likes: [userRef]
}, { timestamps: true }));