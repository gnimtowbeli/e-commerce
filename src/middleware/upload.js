const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Créer les dossiers s'ils n'existent pas
const imageProduitDir = path.join(__dirname, '../../imageProduit');
const logoBoutiqueDir = path.join(__dirname, '../../logoBoutique');
const imgAnnonceDir = path.join(__dirname, '../../imgAnnonce');

[imageProduitDir, logoBoutiqueDir, imgAnnonceDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configuration du stockage pour les images de produits
const productImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imageProduitDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const randomNumber = Math.floor(Math.random() * 1000000000);
    const extension = path.extname(file.originalname);
    const filename = `product-${timestamp}-${randomNumber}${extension}`;
    cb(null, filename);
  }
});

// Configuration du stockage pour les logos de boutiques
const boutiqueLogoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, logoBoutiqueDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const randomNumber = Math.floor(Math.random() * 1000000000);
    const extension = path.extname(file.originalname);
    const filename = `boutique-${timestamp}-${randomNumber}${extension}`;
    cb(null, filename);
  }
});

// Configuration du stockage pour les images d'annonces
const adImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imgAnnonceDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const randomNumber = Math.floor(Math.random() * 1000000000);
    const extension = path.extname(file.originalname);
    const filename = `ad-${timestamp}-${randomNumber}${extension}`;
    cb(null, filename);
  }
});

// Filtre pour les types de fichiers autorisés
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Seules les images (JPEG, JPG, PNG, GIF, WEBP) sont autorisées'), false);
  }
};

// Configuration multer pour les images de produits
const uploadProductImages = multer({
  storage: productImageStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
    files: 3 // Max 3 fichiers
  }
});

// Configuration multer pour les logos de boutiques
const uploadBoutiqueLogo = multer({
  storage: boutiqueLogoStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max
  }
});

// Configuration multer pour les images d'annonces
const uploadAdImage = multer({
  storage: adImageStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max
  }
});

module.exports = {
  uploadProductImages,
  uploadBoutiqueLogo,
  uploadAdImage
};


