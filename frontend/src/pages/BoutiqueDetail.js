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
          Retour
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

      <Grid container spacing={3}>
        {/* 📋 Informations boutique - 35% sur desktop, 100% sur mobile */}
        <Grid item xs={12} md={4.2} sx={{ 
          maxWidth: { md: '400px' },
          width: '100%'
        }}>
          <Card sx={{ 
            height: '100%', 
            maxHeight: { md: '600px' },
            width: '100%'
          }}>
            <CardContent sx={{ 
              p: 3, 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              overflow: 'hidden'
            }}>
              {/* Logo et nom */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar 
                  src={boutique.logo} 
                  sx={{ width: 60, height: 60, bgcolor: 'primary.main' }}
                >
                  <Store sx={{ fontSize: 30 }} />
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
              <Box sx={{ 
                mb: 2, 
                flex: 1, 
                overflow: 'hidden', 
                display: 'flex', 
                flexDirection: 'column' 
              }}>
                <Typography variant="h6" gutterBottom>
                  À propos
                </Typography>
                <Box sx={{
                  flex: 1,
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  p: 1,
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'grey.200',
                  '&::-webkit-scrollbar': { width: '6px' },
                  '&::-webkit-scrollbar-track': { background: '#f1f1f1', borderRadius: '3px' },
                  '&::-webkit-scrollbar-thumb': {
                    background: '#c1c1c1',
                    borderRadius: '3px',
                    '&:hover': { background: '#a8a8a8' },
                  },
                }}>
                  <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.9 }}>
                    {boutique.description || 'Aucune description disponible'}
                  </Typography>
                </Box>
              </Box>

              {/* Spécialités */}
              {boutique.specialties && boutique.specialties.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Spécialités
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {boutique.specialties.map((specialty, index) => (
                      <Chip 
                        key={index} 
                        label={specialty} 
                        color="primary" 
                        variant="outlined"
                        sx={{ 
                          width: 'fit-content',
                          maxWidth: '100%',
                          '& .MuiChip-label': {
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }
                        }}
                      />
                    ))}
                  </Stack>
                </Box>
              )}

              {/* Informations de contact */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Contact
                </Typography>
                <List dense>
                  {boutique.address && (
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon>
                        <LocationOn color="action" sx={{ fontSize: 16 }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={boutique.address} 
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  )}
                  {boutique.phone && (
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon>
                        <Phone color="action" sx={{ fontSize: 16 }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={boutique.phone} 
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  )}
                  {boutique.email && (
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon>
                        <Email color="action" sx={{ fontSize: 16 }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={boutique.email} 
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  )}
                  {boutique.openingHours && (
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon>
                        <Schedule color="action" sx={{ fontSize: 16 }} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={boutique.openingHours} 
                        primaryTypographyProps={{ variant: 'body2' }}
                      />
                    </ListItem>
                  )}
                </List>
              </Box>

              {/* Actions - Section fixe en bas */}
              <Box sx={{ flexShrink: 0 }}>
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingCart />}
                    onClick={() => navigate('/products')}
                    sx={{ flexGrow: 1 }}
                  >
                    Voir produits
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
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* 🛍️ Produits de la boutique - 65% sur desktop, 100% sur mobile */}
        <Grid item xs={12} md={7.8} sx={{ 
          maxWidth: { md: '725px' },
          width: '100%'
        }}>
          <Card sx={{ 
            position: 'relative',
            width: '100%',
            height: { xs: 'auto', md: '100%' },
            maxHeight: { md: '600px' }
          }}>
            <CardContent sx={{ 
              p: 2, 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              overflow: 'hidden'
            }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 700, mb: 2 }}>
                Produits de {boutique.name}
              </Typography>
              
              {/* Zone scrollable des produits */}
              <Box sx={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                '&::-webkit-scrollbar': { width: '6px' },
                '&::-webkit-scrollbar-track': { background: '#f1f1f1', borderRadius: '3px' },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '3px',
                  '&:hover': { background: '#a8a8a8' },
                },
              }}>
                {productsLoading ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary">
                      Chargement des produits...
                    </Typography>
                  </Box>
                ) : products.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Store sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      Aucun produit disponible
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Cette boutique n'a pas encore de produits en vente
                    </Typography>
                  </Box>
                ) : (
                  <Grid container spacing={2}>
                    {products.map((product) => (
                      <Grid item xs={6} key={product.id}>
                        <Card 
                          sx={{ 
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                            '&:hover': {
                              transform: 'translateY(-2px)',
                              boxShadow: 2
                            }
                          }}
                          onClick={() => handleProductClick(product.id)}
                        >
                          <Box sx={{ position: 'relative' }}>
                            <ImageCard
                              src={product.images?.[0]}
                              alt={product.name}
                              height={120}
                              sx={{ borderRadius: 1 }}
                            />
                            {product.stockQuantity === 0 && (
                              <Box
                                sx={{
                                  position: 'absolute',
                                  top: 4,
                                  left: 4,
                                  bgcolor: 'error.main',
                                  color: 'white',
                                  px: 1,
                                  py: 0.5,
                                  borderRadius: 1,
                                  fontSize: '0.7rem'
                                }}
                              >
                                Rupture
                              </Box>
                            )}
                          </Box>
                          
                          <CardContent sx={{ p: 1.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600, fontSize: '0.9rem' }}>
                              {product.name}
                            </Typography>
                            
                            <Box sx={{ mt: 'auto' }}>
                              <Typography variant="h6" color="primary.main" sx={{ fontWeight: 700, fontSize: '1rem' }}>
                                {product.price} FCFA
                              </Typography>
                              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                Stock: {product.stockQuantity || 0}
                              </Typography>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

    </Container>
  );
};

export default BoutiqueDetail;
