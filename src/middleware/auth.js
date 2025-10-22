const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const authenticateToken = async (req, res, next) => {
  try {
    console.log('Auth middleware called');
    console.log('Request headers:', req.headers);
    
    const authHeader = req.headers['authorization'];
    console.log('Authorization header:', authHeader);
    
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
    console.log('Extracted token:', token ? 'Token present' : 'No token');

    if (!token) {
      console.log('No token found in request');
      return res.status(401).json({ message: 'Token d\'accès requis' });
    }

    console.log('Verifying token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Token decoded successfully:', { userId: decoded.userId, role: decoded.role });
    
    // Vérifier que l'utilisateur existe toujours
    console.log('Looking up user in database...');
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      console.log('User not found in database');
      return res.status(401).json({ message: 'Utilisateur non trouvé' });
    }

    console.log('User found:', { id: user.id, role: user.role, isBlocked: user.isBlocked });

    if (user.isBlocked) {
      console.log('User is blocked');
      return res.status(403).json({ message: 'Compte bloqué' });
    }

    req.user = decoded;
    console.log('Authentication successful, proceeding to route handler');
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    if (error.name === 'JsonWebTokenError') {
      console.log('JWT error:', error.message);
      return res.status(401).json({ message: 'Token invalide' });
    }
    if (error.name === 'TokenExpiredError') {
      console.log('Token expired:', error.message);
      return res.status(401).json({ message: 'Token expiré' });
    }
    console.error('Auth middleware error:', error);
    res.status(500).json({ message: 'Erreur d\'authentification' });
  }
};

module.exports = { authenticateToken };
