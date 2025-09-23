const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  fullName: { type: String },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  password: { type: String },
  profileImage: { type: String },
  country: { type: String },
  state: { type: String },
  city: { type: String },
  dob: { type: Date },
  interests: [String],
  termsAccepted: { type: Boolean, default: false },
  provider: { type: String },
  providerId: { type: String },
  otp: {
    code: String,
    expiresAt: Date,
    resetToken: String
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
