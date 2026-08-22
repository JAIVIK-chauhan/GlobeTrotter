import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  const headerToken = req.headers.authorization?.startsWith('Bearer ') && req.headers.authorization.split(' ')[1];
  const cookieToken = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('gt_token='))?.slice('gt_token='.length);
  const token = headerToken || cookieToken;
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'development-secret-change-me');
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'Account no longer exists.' });
    next();
  } catch {
    res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}
