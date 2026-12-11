import mongoose from 'mongoose';

const gameSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  sport: { type: String, required: true, trim: true },
  description: { type: String, default: '', maxlength: 1000 },
  location: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  maxPlayers: { type: Number, default: 10, min: 2, max: 100 },
  players: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: String, default: 'public' },
  status: { type: String, enum: ['open', 'cancelled', 'completed'], default: 'open' }
}, { timestamps: true });

export default mongoose.model('Game', gameSchema);
