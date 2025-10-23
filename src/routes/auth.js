const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { 
      firstName, 
      lastName, 
      email, 
      phone, 
      password, 
      role = 'USER',
      businessName,
      wantsBoutique,
      profilePhoto
    } = req.body;

    // Validation: email ou phone requis
    if (!email && !phone) {
      return res.status(400).json({ message: 'Email ou téléphone requis' });
    }

    // Check if user already exists (email ou phone)
    const whereClause = email ? { email } : { phone };
    const existingUser = await prisma.user.findFirst({
      where: whereClause
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Utilisateur déjà existant (email ou téléphone déjà utilisé)' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        name: `${firstName} ${lastName}`,
        email,
        phone,
        passwordHash: hashedPassword,
        role: role || 'USER',
        businessName,
        wantsBoutique,
        profilePhoto,
        isApproved: false // Par défaut, les comptes ne sont pas approuvés
      }
    });

    // Cart will be created when user adds first item

    // Create boutique if vendor wants one
    if (role === 'VENDOR' && wantsBoutique && businessName) {
      await prisma.boutique.create({
        data: {
          name: businessName,
          vendorId: user.id,
          description: 'Description de la boutique à compléter',
          address: 'Adresse à définir',
          quartier: 'Quartier à définir',
          phone: user.phone,
          whatsapp: user.phone,
          email: user.email,
          openingHours: 'Lundi - Vendredi: 9h - 18h',
          specialties: ['Mode', 'Accessoires'],
          logo: user.profilePhoto,
          isActive: true,
          isSuspended: false,
          assignedReferenceCode: `REF-${user.id.slice(-6).toUpperCase()}`,
          codeUsageCount: 0,
          maxCodeUsage: 100
        }
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, phone: user.phone, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Utilisateur créé avec succès',
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        profilePhoto: user.profilePhoto
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      meta: error.meta
    });
    
    if (error.code === 'P2002') {
      return res.status(400).json({ message: 'Email ou téléphone déjà utilisé' });
    }
    
    res.status(500).json({ 
      message: 'Erreur interne du serveur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { phone: identifier }
        ]
      }
    });

    if (!user) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }

    // Check if user is approved (except for admin)
    if (user.role !== 'ADMIN' && !user.isApproved) {
      return res.status(403).json({ 
        message: 'Votre compte est en attente d\'approbation. Veuillez contacter l\'administrateur.' 
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, phone: user.phone, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        name: user.name,
        role: user.role,
        profilePhoto: user.profilePhoto
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Erreur interne du serveur' });
  }
});

module.exports = router;
