import { Readable } from 'node:stream';
import cloudinary from '../config/cloudinary.js';
import User from '../models/User.js';

export async function uploadAvatar(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose an image file (maximum 5 MB)' });
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ message: 'Image upload is not configured. Add Cloudinary credentials to backend/.env.' });
    }
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'sportsync/avatars', resource_type: 'image' }, (error, value) => error ? reject(error) : resolve(value));
      Readable.from(req.file.buffer).pipe(stream);
    });
    const user = await User.findByIdAndUpdate(req.user._id, { avatarUrl: result.secure_url }, { new: true });
    res.json({ avatarUrl: user.avatarUrl });
  } catch (error) { next(error); }
}
