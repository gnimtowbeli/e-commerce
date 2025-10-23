const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const orderRoutes = require('./routes/orders');
const cartRoutes = require('./routes/cart');
const userRoutes = require('./routes/users');
const boutiqueRoutes = require('./routes/boutiques');
const adminRoutes = require('./routes/admin');
const annonceRoutes = require('./routes/annonces');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
   origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Servir les fichiers statiques pour les logos de boutiques
const path = require('path');
app.use('/logoBoutique', express.static(path.join(__dirname, '../logoBoutique')));

// Servir les fichiers statiques pour les images de produits
app.use('/imageProduit', express.static(path.join(__dirname, '../imageProduit')));

// Servir les fichiers statiques pour les images des annonces
app.use('/imgAnnonce', express.static(path.join(__dirname, '../imgAnnonce')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/users', userRoutes);
app.use('/api/boutiques', boutiqueRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/annonces', annonceRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'E-commerce API is running!' });
});

// // Error handling middleware
// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ message: 'Something went wrong!' });
// });

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
