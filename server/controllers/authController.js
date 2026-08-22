import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'development-secret-change-me', { expiresIn: '7d' });
const responseUser = (user) => ({ id: user._id, name: user.name, email: user.email, avatar: user.avatar, preferences: user.preferences });
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 };
const sendSession = (res, user, status = 200) => res.status(status).cookie('gt_token', tokenFor(user._id), cookieOptions).json({ user: responseUser(user) });

export async function signup(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required.' });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name, email, password });
    sendSession(res, user, 201);
  } catch (error) { res.status(400).json({ message: error.message }); }
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password || ''))) return res.status(401).json({ message: 'Incorrect email or password.' });
  sendSession(res, user);
}

export async function me(req, res) { res.json({ user: responseUser(req.user) }); }
export function logout(_, res) { res.clearCookie('gt_token', cookieOptions).json({ message: 'Signed out.' }); }
