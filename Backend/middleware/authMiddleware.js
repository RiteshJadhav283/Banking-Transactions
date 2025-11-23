import jwt from 'jsonwebtoken';
import { User } from '../models/user.js';

// Protect middleware: verifies Bearer token, finds user, attaches req.user (without password).
export const protect = async (req, res, next) => {
  try {
    // Read Authorization header
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Not authorized: token missing' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Not authorized: token missing' });

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (verifyErr) {
      return res.status(401).json({ error: 'Not authorized: token invalid' });
    }

    // Extract possible identifier fields from token payload
    const userId = decoded?.id || decoded?._id || decoded?.userId;
    const username = decoded?.username;

    // Lookup user by id or username
    let user = null;
    if (userId) {
      user = await User.findById(userId).select('-password');
    } else if (username) {
      user = await User.findOne({ username }).select('-password');
    }

    if (!user) {
      return res.status(401).json({ error: 'Not authorized: user not found' });
    }

    // Attach the user document (without password) to req.user for downstream handlers
    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ error: `Not authorized: ${err.message}` });
  }
};