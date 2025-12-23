const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT authentication middleware
exports.authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Verify user still exists
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'Invalid user' });
    }
    
    req.user = { id: decoded.id };
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

