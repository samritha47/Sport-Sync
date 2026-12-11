import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { writeAudit } from '../middleware/audit.js';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(100)
});

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === 'true',
  sameSite: process.env.COOKIE_SECURE === 'true' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000
});

function safeUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, bio: user.bio, location: user.location, sports: user.sports, avatarUrl: user.avatarUrl };
}

function issueToken(user, res) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.cookie('token', token, cookieOptions());
}

export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);
    const email = data.email.toLowerCase();
    if (await User.findOne({ email })) return res.status(409).json({ message: 'Email is already registered' });
    const password = await bcrypt.hash(data.password, 12);
    // Public registration can never choose the admin role.
    const user = await User.create({ name: data.name, email, password, role: 'user' });
    issueToken(user, res);
    await writeAudit({ actor: user._id, action: 'REGISTER', resource: 'User', resourceId: String(user._id) });
    res.status(201).json({ user: safeUser(user) });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const email = String(req.body.email || '').toLowerCase();
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    issueToken(user, res);
    await writeAudit({ actor: user._id, action: 'LOGIN', resource: 'User', resourceId: String(user._id) });
    res.json({ user: safeUser(user) });
  } catch (error) { next(error); }
}

export async function logout(req, res) {
  res.clearCookie('token', { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true', sameSite: process.env.COOKIE_SECURE === 'true' ? 'none' : 'lax' });
  res.json({ message: 'Logged out successfully' });
}

export async function me(req, res) { res.json({ user: safeUser(req.user) }); }
