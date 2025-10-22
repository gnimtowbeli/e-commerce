import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Stack,
  Chip,
  Rating,
  IconButton,
  Breadcrumbs,
  Link,
  Divider,
  Avatar,
  Badge,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  WhatsApp,
  Phone,
  Email,
  LocationOn,
  Schedule,
  Store,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingCart
} from '@mui/icons-material';
import boutiqueService from '../services/boutiqueService';
import { productService } from '../services/productService';
import ImageCard from '../components/ImageCard';

const BoutiqueDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [boutique, setBoutique] = useState(null);
  const [boutiques, setBoutiques] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentProductIndex, setCurrentProductIndex] = useState(0);

  useEffect(() => {
    const fetchBoutiqueAndData = async () => {
      try {
        setLoading(true);
        // Récupérer la boutique actuelle
        const boutiqueData = await boutiqueService.getBoutique(id);
        setBoutique(boutiqueData);
        
        // Récupérer la liste des boutiques pour la navigation
        const boutiquesData = await boutiqueService.getBoutiques();
        setBoutiques(boutiquesData.boutiques || boutiquesData);
        
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement de la boutique:', err);
        setError('Boutique non trouvée');
      } finally {
        setLoading(false);
      }
    };

    const fetchProducts = async () => {
      try {
        setProductsLoading(true);
        // Récupérer les produits de cette boutique
        const productsData = await boutiqueService.getBoutiqueProducts(id);
        setProducts(productsData.products || []);
      } catch (err) {
        console.error('Erreur lors du chargement des produits:', err);
        setProducts([]);
      } finally {
        setProductsLoading(false);
      }
    };

    if (id) {
      fetchBoutiqueAndData();
      fetchProducts();
    }
  }, [id]);

  // Navigation entre boutiques
  const getCurrentBoutiqueIndex = () => {
    return boutiques.findIndex(b => b.id === id);
  };

  const getPreviousBoutique = () => {
    const currentIndex = getCurrentBoutiqueIndex();
    if (currentIndex > 0) {
      return boutiques[currentIndex - 1];
    }
    return null;
  };

  const getNextBoutique = () => {
    const currentIndex = getCurrentBoutiqueIndex();
    if (currentIndex < boutiques.length - 1) {
      return boutiques[currentIndex + 1];
    }
    return null;
  };

  const handlePreviousBoutique = () => {
    const previousBoutique = getPreviousBoutique();
    if (previousBoutique) {
      navigate(`/boutiques/${previousBoutique.id}`);
    }
  };

  const handleNextBoutique = () => {
    const nextBoutique = getNextBoutique();
    if (nextBoutique) {
      navigate(`/boutiques/${nextBoutique.id}`);
    }
  };

  const handleWhatsAppClick = () => {
    if (boutique?.whatsapp || boutique?.phone || boutique?.user?.phone) {
      const phoneNumber = (boutique.whatsapp || boutique.phone || boutique.user.phone).replace(/\D/g, '');
      const message = `Bonjour, je suis intéressé par les produits de ${boutique.name}`;
      window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const handleProductClick = (productId) => {
    navigate(`/products/${productId}`);
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Chargement de la boutique...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error || !boutique) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <Typography variant="h6" color="error">
            {error || 'Boutique non trouvée'}
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Navigation Breadcrumb */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link 
          color="inherit" 
          href="/" 
          onClick={(e) => { e.preventDefault(); navigate('/'); }}
          sx={{ cursor: 'pointer' }}
        >
          Accueil
        </Link>
        <Link 
          color="inherit" 
          href="/boutiques" 
          onClick={(e) => { e.preventDefault(); navigate('/boutiques'); }}
          sx={{ cursor: 'pointer' }}
        >
          Boutiques
        </Link>
        <Typography color="text.primary">{boutique.name}</Typography>
      </Breadcrumbs>

      {/* Navigation Boutiques */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/boutiques')}
          variant="outlined"
        >
          Retour aux boutiques
        </Button>
        <Stack direction="row" spacing={2} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {getCurrentBoutiqueIndex() + 1} / {boutiques.length}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              startIcon={<ArrowBack />}
              variant="outlined"
              size="small"
              onClick={handlePreviousBoutique}
              disabled={!getPreviousBoutique()}
              title={getPreviousBoutique() ? `Précédent: ${getPreviousBoutique().name}` : 'Première boutique'}
            >
              Précédent
            </Button>
            <Button
              endIcon={<ArrowForward />}
              variant="outlined"
              size="small"
              onClick={handleNextBoutique}
              disabled={!getNextBoutique()}
              title={getNextBoutique() ? `Suivant: ${getNextBoutique().name}` : 'Dernière boutique'}
            >
              Suivant
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Grid container spacing={4}>
        {/* Informations boutique */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={3}>
                {/* Logo et nom */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar 
                    src={boutique.logo} 
                    sx={{ width: 80, height: 80, bgcolor: 'primary.main' }}
                  >
                    <Store sx={{ fontSize: 40 }} />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                      {boutique.name}
                    </Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Rating value={4.5} precision={0.1} size="small" readOnly />
                      <Typography variant="body2" color="text.secondary">
                        (0 avis)
                      </Typography>
                    </Stack>
                  </Box>
                </Box>

                {/* Description */}
                <Box>
                  <Typography variant="h6" gutterBottom>
                    À propos
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {boutique.description || 'Aucune description disponible'}
                  </Typography>
                </Box>

                {/* Spécialités */}
                {boutique.specialties && boutique.specialties.length > 0 && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Spécialités
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {boutique.specialties.map((specialty, index) => (
                        <Chip key={index} label={specialty} color="primary" variant="outlined" />
                      ))}
                    </Stack>
                  </Box>
                )}

                {/* Informations de contact */}
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Informations de contact
                  </Typography>
                  <List dense>
                    {boutique.address && (
                      <ListItem>
                        <ListItemIcon>
                          <LocationOn color="action" />
                        </ListItemIcon>
                        <ListItemText primary={boutique.address} />
                      </ListItem>
                    )}
                    {boutique.phone && (
                      <ListItem>
                        <ListItemIcon>
                          <Phone color="action" />
                        </ListItemIcon>
                        <ListItemText primary={boutique.phone} />
                      </ListItem>
                    )}
                    {boutique.email && (
                      <ListItem>
                        <ListItemIcon>
                          <Email color="action" />
                        </ListItemIcon>
                        <ListItemText primary={boutique.email} />
                      </ListItem>
                    )}
                    {boutique.openingHours && (
                      <ListItem>
                        <ListItemIcon>
                          <Schedule color="action" />
                        </ListItemIcon>
                        <ListItemText primary={boutique.openingHours} />
                      </ListItem>
                    )}
                  </List>
                </Box>

                {/* Actions */}
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingCart />}
                    onClick={() => navigate('/products')}
                    sx={{ flexGrow: 1 }}
                  >
                    Voir tous les produits
                  </Button>
                  
                  {(boutique.whatsapp || boutique.phone || boutique.user?.phone) && (
                    <Button
                      variant="contained"
                      startIcon={<WhatsApp />}
                      onClick={handleWhatsAppClick}
                      sx={{ 
                        bgcolor: '#25D366',
                        '&:hover': { bgcolor: '#128C7E' }
                      }}
                    >
                      WhatsApp
                    </Button>
                  )}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Image de la boutique */}
        <Grid item xs={12} md={6}>
          <Card>
            <ImageCard
              src={boutique.logo}
              alt={boutique.name}
              height={400}
              sx={{ borderRadius: 1 }}
            />
          </Card>
        </Grid>
      </Grid>

      {/* Produits de la boutique */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
          Produits de {boutique.name}
        </Typography>
        
        {productsLoading ? (
          <Card>
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="text.secondary">
                  Chargement des produits...
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ) : products.length === 0 ? (
          <Card>
            <CardContent>
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Store sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Aucun produit disponible
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Cette boutique n'a pas encore de produits en vente
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {products.map((product) => (
              <Grid item xs={12} sm={6} lg={3} key={product.id}>
                <Card 
                  sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4
                    }
                  }}
                  onClick={() => handleProductClick(product.id)}
                >
                  <Box sx={{ position: 'relative' }}>
                    <ImageCard
                      src={product.images?.[0]}
                      alt={product.name}
                      height={200}
                    />
                    {product.stockQuantity === 0 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          left: 8,
                          bgcolor: 'error.main',
                          color: 'white',
                          px: 1,
                          py: 0.5,
                          borderRadius: 1,
                          fontSize: '0.75rem'
                        }}
                      >
                        Rupture
                      </Box>
                    )}
                  </Box>
                  
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {product.name}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      paragraph
                      sx={{ 
                        flexGrow: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      {product.description}
                    </Typography>
                    
                    <Box sx={{ mt: 'auto' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h5" color="primary.main" sx={{ fontWeight: 700 }}>
                          {product.price}€
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Stock: {product.stockQuantity || 0}
                        </Typography>
                      </Box>
                      
                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<ShoppingCart />}
                        disabled={product.stockQuantity === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleProductClick(product.id);
                        }}
                      >
                        Voir détails
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Container>
  );
};

export default BoutiqueDetail;
