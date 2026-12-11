import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  bio: { type: String, default: '', maxlength: 300 },
  location: { type: String, default: '' },
  sports: [{ type: String }],
  avatarUrl: { type: String, default: '' },
  tenantId: { type: String, default: 'public' }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
