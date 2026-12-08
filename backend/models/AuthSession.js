const mongoose = require('mongoose');

const authSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  adminOnly: { type: Boolean, default: false },
  expiresAt: { type: Date, required: true, expires: 0 },
});

module.exports = mongoose.model('AuthSession', authSessionSchema);
