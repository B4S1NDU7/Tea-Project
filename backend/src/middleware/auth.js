import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function authenticate(req, res, next) {
  if (!req.headers.authorization) return res.status(401).json({ message: 'Please log in to continue.' });
  return optionalAuthenticate(req, res, next);
}

export async function optionalAuthenticate(req, res, next) {
  if (!req.headers.authorization) return next();
  if (!req.headers.authorization.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Please log in to continue.' });
  }
  const token = req.headers.authorization.slice(7);

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('_id name email role');
    if (!user) return res.status(401).json({ message: 'Your account is no longer available.' });
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Administrator access is required.' });
  return next();
}
