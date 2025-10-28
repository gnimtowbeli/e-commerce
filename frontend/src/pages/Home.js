import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Box,
  Chip,
  Stack,
  Avatar,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  LocalShipping,
  Security,
  Support,
  Star,
  TrendingUp,
  FlashOn,
  Search,
  ShoppingCart,
  Visibility
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';

const Home = () => {
  const navigate = useNavigate();
  
  // États pour les produits
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);

  // Charger les produits
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getProducts();
      setProducts(data.products || []);
      setFilteredProducts(data.products || []);
    } catch (err) {
      console.error('Erreur lors du chargement des produits:', err);
      setError('Erreur lors du chargement des produits');
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les produits
  useEffect(() => {
    let filtered = products;
    
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory) {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }
    
    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory]);

  // Charger les produits au montage du composant
  useEffect(() => {
    loadProducts();
  }, []);

  const features = [
    {
      title: 'Livraison Express',
      description: 'Livraison gratuite et rapide en 24h partout en France',
      icon: <LocalShipping sx={{ fontSize: 40, color: 'primary.main' }} />,
      color: '#e3f2fd'
    },
    {
      title: 'Paiement Sécurisé',
      description: 'Transactions 100% sécurisées avec cryptage SSL',
      icon: <Security sx={{ fontSize: 40, color: 'success.main' }} />,
      color: '#e8f5e8'
    },
    {
      title: 'Support 24/7',
      description: 'Notre équipe est là pour vous aider à tout moment',
      icon: <Support sx={{ fontSize: 40, color: 'secondary.main' }} />,
      color: '#fce4ec'
    }
  ];

  const categories = [
    { name: 'Électronique', count: 150, color: '#1976d2' },
    { name: 'Mode', count: 89, color: '#dc004e' },
    { name: 'Maison', count: 67, color: '#2e7d32' },
    { name: 'Sport', count: 45, color: '#f57c00' },
    { name: 'Beauté', count: 32, color: '#7b1fa2' },
    { name: 'Livre', count: 28, color: '#5d4037' }
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: 8,
          mb: 6
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Stack spacing={3}>
                <Chip 
                  icon={<FlashOn />} 
                  label="Nouveautés" 
                  color="secondary" 
                  sx={{ alignSelf: 'flex-start' }}
                />
                <Typography variant="h2" component="h1" sx={{ fontWeight: 700 }}>
                  Découvrez des produits
                  <Box component="span" sx={{ color: '#ffd54f' }}> exceptionnels</Box>
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9 }}>
                  Plus de 10,000 produits de qualité à des prix imbattables
                </Typography>
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate('/products')}
                    sx={{ 
                      bgcolor: 'white',
                      color: 'primary.main',
                      '&:hover': { bgcolor: '#f5f5f5' }
                    }}
                  >
                    Découvrir maintenant
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    sx={{ 
                      borderColor: 'white',
                      color: 'white',
                      '&:hover': { 
                        borderColor: 'white',
                        bgcolor: 'rgba(255,255,255,0.1)'
                      }
                    }}
                  >
                    Voir les offres
                  </Button>
                </Stack>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                sx={{
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: 4,
                  p: 4,
                  textAlign: 'center',
                  backdropFilter: 'blur(10px)'
                }}
              >
                <Typography variant="h4" gutterBottom>
                  🛍️
                </Typography>
                <Typography variant="h6">
                  Shopping en ligne simplifié
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {/* Features Section */}
        <Box sx={{ mb: 8 }}>
          <Typography variant="h3" textAlign="center" gutterBottom>
            Pourquoi choisir ShopEase ?
          </Typography>
          <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
            Nous nous engageons à vous offrir la meilleure expérience d'achat
          </Typography>
          
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card 
                  sx={{ 
                    height: '100%',
                    textAlign: 'center',
                    p: 3,
                    background: feature.color,
                    border: 'none'
                  }}
                >
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: 'white',
                      boxShadow: 2
                    }}
                  >
                    {feature.icon}
                  </Avatar>
                  <Typography variant="h5" component="h3" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {feature.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Categories Section */}
        <Box sx={{ mb: 8 }}>
          <Typography variant="h3" textAlign="center" gutterBottom>
            Explorez nos catégories
          </Typography>
          <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
            Trouvez exactement ce que vous cherchez
          </Typography>
          
          <Grid container spacing={3}>
            {categories.map((category, index) => (
              <Grid item xs={6} sm={4} md={2} key={index}>
                <Card 
                  sx={{ 
                    textAlign: 'center',
                    p: 2,
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4
                    }
                  }}
                  onClick={() => navigate('/products')}
                >
                  <Box
                    sx={{
                      width: 60,
                      height: 60,
                      borderRadius: '50%',
                      bgcolor: category.color,
                      mx: 'auto',
                      mb: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '1.5rem'
                    }}
                  >
                    {category.name.charAt(0)}
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    {category.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {category.count} produits
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Stats Section */}
        <Box
          sx={{
            background: 'linear-gradient(45deg, #f3f4f6, #e5e7eb)',
            borderRadius: 4,
            p: 4,
            mb: 6
          }}
        >
          <Grid container spacing={4} textAlign="center">
            <Grid item xs={6} md={3}>
              <Typography variant="h3" color="primary.main" gutterBottom>
                10K+
              </Typography>
              <Typography variant="h6">Produits</Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="h3" color="primary.main" gutterBottom>
                50K+
              </Typography>
              <Typography variant="h6">Clients</Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="h3" color="primary.main" gutterBottom>
                99%
              </Typography>
              <Typography variant="h6">Satisfaction</Typography>
            </Grid>
            <Grid item xs={6} md={3}>
              <Typography variant="h3" color="primary.main" gutterBottom>
                24h
              </Typography>
              <Typography variant="h6">Livraison</Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Section Produits */}
        <Box sx={{ mb: 8 }}>
          <Typography variant="h3" textAlign="center" gutterBottom>
            Nos Produits
          </Typography>
          <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
            Découvrez notre sélection de produits de qualité
          </Typography>

          {/* Barre de recherche et filtres */}
          <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
            <TextField
              placeholder="Rechercher des produits..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 300 }}
            />
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                label="Catégorie"
              >
                <MenuItem value="">Toutes les catégories</MenuItem>
                <MenuItem value="Électronique">Électronique</MenuItem>
                <MenuItem value="Mode">Mode</MenuItem>
                <MenuItem value="Maison">Maison</MenuItem>
                <MenuItem value="Sport">Sport</MenuItem>
                <MenuItem value="Livre">Livre</MenuItem>
                <MenuItem value="Autre">Autre</MenuItem>
              </Select>
            </FormControl>
          </Box>

          {/* Affichage des produits */}
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ mb: 4 }}>
              {error}
            </Alert>
          ) : filteredProducts.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary">
                Aucun produit trouvé
              </Typography>
              <Button 
                variant="contained" 
                onClick={() => navigate('/products')}
                sx={{ mt: 2 }}
              >
                Voir tous les produits
              </Button>
            </Box>
          ) : (
            <Grid container spacing={3}>
              {filteredProducts.slice(0, 12).map((product) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={product.id}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4
                      }
                    }}
                  >
                    <Box sx={{ position: 'relative' }}>
                      <CardMedia
                        component="img"
                        height="200"
                        image={product.images?.[0] || '/img/no_media.jpg'}
                        alt={product.name}
                        sx={{ objectFit: 'cover' }}
                      />
                      <Chip
                        label={product.isActive ? 'Disponible' : 'Indisponible'}
                        color={product.isActive ? 'success' : 'error'}
                        size="small"
                        sx={{ position: 'absolute', top: 8, right: 8 }}
                      />
                    </Box>
                    
                    <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                      <Box sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                          Nom produit:
                        </Typography>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                          {product.name}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                          Description:
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {product.description}
                        </Typography>
                      </Box>

                      <Box sx={{ mt: 'auto' }}>
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="h6" color="primary.main" gutterBottom sx={{ fontWeight: 'bold' }}>
                            Prix: {product.price} FCFA
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Stock disponible: {product.stockQuantity || 0} unité(s)
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Catégorie: {product.category || 'Non définie'}
                          </Typography>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              Statut:
                            </Typography>
                            <Chip
                              label={product.isActive ? 'Disponible' : 'Indisponible'}
                              color={product.isActive ? 'success' : 'error'}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        </Box>

                        <Stack direction="row" spacing={1}>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<Visibility />}
                            onClick={() => navigate(`/product/${product.id}`)}
                            fullWidth
                          >
                            Voir
                          </Button>
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<ShoppingCart />}
                            disabled={!product.isActive}
                            fullWidth
                          >
                            Ajouter
                          </Button>
                        </Stack>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Bouton pour voir plus de produits */}
          {filteredProducts.length > 12 && (
            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <Button 
                variant="contained" 
                size="large"
                onClick={() => navigate('/products')}
              >
                Voir tous les produits ({filteredProducts.length})
              </Button>
            </Box>
          )}
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
