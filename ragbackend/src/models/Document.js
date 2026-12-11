import mongoose from 'mongoose';
const chunkSchema = new mongoose.Schema({ text: String, page: Number }, { _id: false });
const documentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  chunks: { type: [chunkSchema], default: [] },
  tenantId: { type: String, default: 'public' }
}, { timestamps: true });
export default mongoose.model('RagDocument', documentSchema);
