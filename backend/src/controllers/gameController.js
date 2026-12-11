import Game from '../models/Game.js';
import { writeAudit } from '../middleware/audit.js';

export async function listGames(req, res, next) {
  try {
    const { sport, search } = req.query;
    const filter = { tenantId: req.tenantId, status: 'open' };
    if (sport) filter.sport = new RegExp(`^${String(sport).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { location: new RegExp(search, 'i') }];
    const games = await Game.find(filter).populate('createdBy', 'name avatarUrl').populate('players', 'name').sort({ date: 1 });
    res.json({ games });
  } catch (error) { next(error); }
}

export async function createGame(req, res, next) {
  try {
    const { title, sport, description, location, date, maxPlayers } = req.body;
    if (!title || !sport || !location || !date) return res.status(400).json({ message: 'Title, sport, location and date are required' });
    const game = await Game.create({
      title, sport, description, location, date, maxPlayers: Number(maxPlayers) || 10,
      createdBy: req.user._id, players: [req.user._id], tenantId: req.tenantId
    });
    await writeAudit({ actor: req.user._id, action: 'GAME_CREATED', resource: 'Game', resourceId: String(game._id), tenantId: req.tenantId });
    res.status(201).json({ game });
  } catch (error) { next(error); }
}

export async function joinGame(req, res, next) {
  try {
    const game = await Game.findOne({ _id: req.params.id, tenantId: req.tenantId, status: 'open' });
    if (!game) return res.status(404).json({ message: 'Game not found' });
    if (game.players.some(id => String(id) === String(req.user._id))) return res.status(409).json({ message: 'You already joined this game' });
    if (game.players.length >= game.maxPlayers) return res.status(400).json({ message: 'This game is full' });
    game.players.push(req.user._id);
    await game.save();
    await writeAudit({ actor: req.user._id, action: 'GAME_JOINED', resource: 'Game', resourceId: String(game._id), tenantId: req.tenantId });
    res.json({ game });
  } catch (error) { next(error); }
}

export async function deleteGame(req, res, next) {
  try {
    const game = await Game.findOne({ _id: req.params.id, tenantId: req.tenantId });
    if (!game) return res.status(404).json({ message: 'Game not found' });
    const owner = String(game.createdBy) === String(req.user._id);
    if (!owner && req.user.role !== 'admin') return res.status(403).json({ message: 'Only the creator or an admin can delete this game' });
    await game.deleteOne();
    await writeAudit({ actor: req.user._id, action: 'GAME_DELETED', resource: 'Game', resourceId: String(req.params.id), tenantId: req.tenantId });
    res.json({ message: 'Game deleted' });
  } catch (error) { next(error); }
}

export async function myGames(req, res, next) {
  try {
    const games = await Game.find({ tenantId: req.tenantId, $or: [{ createdBy: req.user._id }, { players: req.user._id }] }).sort({ date: 1 });
    res.json({ games });
  } catch (error) { next(error); }
}
