import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const UserSchema = new mongoose.Schema({
  user_id: { type: String, unique: true, index: true },
  name: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    index: true, 
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
  },
  contactNumber: { type: String, match: [/^\d{10}$/, 'Contact number must be exactly 10 digits'] },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'Staff'], default: 'Staff' },
  status: { type: String, enum: ['Active', 'Inactive', 'Pending'], default: 'Active' },
  last_login: { type: Date },
  audit_logs: [{
    action: String,
    timestamp: { type: Date, default: Date.now },
    performed_by: String
  }]
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } // Automates C/U timestamps
});

// Middleware to hash passwords securely upon creation/update
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password_hash')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password_hash = await bcrypt.hash(this.password_hash, salt);
  next();
});

// Caching to prevent OverwriteModelError in integrated system
export default mongoose.models.User || mongoose.model('User', UserSchema);
