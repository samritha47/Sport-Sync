import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';

export async function updateProfile(req, res, next) {
  try {
    const allowed = ['name', 'bio', 'location', 'sports'];
    const updates = {};
    for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, bio: user.bio, location: user.location, sports: user.sports, avatarUrl: user.avatarUrl } });
  } catch (error) { next(error); }
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find({ tenantId: req.tenantId }).select('name email role location sports createdAt').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) { next(error); }
}

export async function auditLogs(req, res, next) {
  try {
    const logs = await AuditLog.find({ tenantId: req.tenantId }).populate('actor', 'name email').sort({ createdAt: -1 }).limit(100);
    res.json({ logs });
  } catch (error) { next(error); }
}
