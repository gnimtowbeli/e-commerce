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
  SwipeableDrawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  WhatsApp,
  ShoppingCart,
  Favorite,
  Share,
  Store,
  Phone,
  Email,
  LocationOn,
  ChevronLeft,
  ChevronRight
} from '@mui/icons-material';
import { productService } from '../services/productService';
import ImageCard from '../components/ImageCard';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const fetchProductAndList = async () => {
      try {
        setLoading(true);
        // Récupérer le produit actuel
        const productData = await productService.getProduct(id);
        setProduct(productData);
        
        // Récupérer la liste des produits pour la navigation
        const productsData = await productService.getProducts();
        setProducts(productsData.products || productsData);
        
        setError(null);
      } catch (err) {
        console.error('Erreur lors du chargement du produit:', err);
        setError('Produit non trouvé');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProductAndList();
    }
  }, [id]);

  // Raccourcis clavier pour la navigation
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'ArrowLeft' && getPreviousProduct()) {
        handlePreviousProduct();
      } else if (event.key === 'ArrowRight' && getNextProduct()) {
        handleNextProduct();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [products, id]);

  const handlePreviousImage = () => {
    if (product?.images?.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? product.images.length - 1 : prev - 1
      );
    }
  };

  const handleNextImage = () => {
    if (product?.images?.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === product.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const handleWhatsAppClick = () => {
    if (product?.boutique?.whatsapp || product?.boutique?.phone || product?.boutique?.user?.phone) {
      const phoneNumber = (product.boutique.whatsapp || product.boutique.phone || product.boutique.user.phone).replace(/\D/g, '');
      const message = `Bonjour, je suis intéressé par le produit "${product.name}" de ${product.boutique?.name || 'votre boutique'}`;
      window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  // Navigation entre produits
  const getCurrentProductIndex = () => {
    return products.findIndex(p => p.id === id);
  };

  const getPreviousProduct = () => {
    const currentIndex = getCurrentProductIndex();
    if (currentIndex > 0) {
      return products[currentIndex - 1];
    }
    return null;
  };

  const getNextProduct = () => {
    const currentIndex = getCurrentProductIndex();
    if (currentIndex < products.length - 1) {
      return products[currentIndex + 1];
    }
    return null;
  };

  const handlePreviousProduct = () => {
    const previousProduct = getPreviousProduct();
    if (previousProduct) {
      navigate(`/products/${previousProduct.id}`);
    }
  };

  const handleNextProduct = () => {
    const nextProduct = getNextProduct();
    if (nextProduct) {
      navigate(`/products/${nextProduct.id}`);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            Chargement du produit...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <Typography variant="h6" color="error">
            {error || 'Produit non trouvé'}
          </Typography>
        </Box>
      </Container>
    );
  }

  const hasMultipleImages = product.images && product.images.length > 1;
  const currentImage = product.images?.[currentImageIndex] || null;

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
          href="/products" 
          onClick={(e) => { e.preventDefault(); navigate('/products'); }}
          sx={{ cursor: 'pointer' }}
        >
          Produits
        </Link>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      {/* Navigation Produits */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/products')}
          variant="outlined"
        >
          Retour aux produits
        </Button>
        <Stack direction="row" spacing={2} alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {getCurrentProductIndex() + 1} / {products.length}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              startIcon={<ArrowBack />}
              variant="outlined"
              size="small"
              onClick={handlePreviousProduct}
              disabled={!getPreviousProduct()}
              title={getPreviousProduct() ? `Précédent: ${getPreviousProduct().name}` : 'Premier produit'}
            >
              Précédent
            </Button>
            <Button
              endIcon={<ArrowForward />}
              variant="outlined"
              size="small"
              onClick={handleNextProduct}
              disabled={!getNextProduct()}
              title={getNextProduct() ? `Suivant: ${getNextProduct().name}` : 'Dernier produit'}
            >
              Suivant
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Grid container spacing={3}>
        {/* 📋 Informations produit - 35% sur desktop, 100% sur mobile */}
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
              {/* Titre */}
              <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                {product.name}
              </Typography>
              
              {product.category && (
                <Chip 
                  label={product.category} 
                  color="primary" 
                  variant="outlined" 
                  sx={{ 
                    mb: 2,
                    width: 'fit-content',
                    maxWidth: '100%',
                    '& .MuiChip-label': {
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }
                  }} 
                />
              )}

              {/* Prix */}
              <Typography variant="h3" color="primary.main" sx={{ fontWeight: 700, mb: 1 }}>
                {product.price} FCFA
              </Typography>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Stock: {product.stockQuantity || 0} unités
              </Typography>

              {/* Boutique */}
              {product.boutique && (
                <Box sx={{ mb: 1 }}>
                  <Typography variant="h6" gutterBottom>
                    Vendu par
                  </Typography>
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 2,
                      cursor: 'pointer',
                      p: 1,
                      borderRadius: 1,
                      '&:hover': { bgcolor: 'action.hover' }
                    }}
                    onClick={() => navigate(`/boutiques/${product.boutique?.id}`)}
                  >
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <Store />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {product.boutique.name}
                      </Typography>
                      {product.boutique.address && (
                        <Typography variant="body2" color="text.secondary">
                          <LocationOn sx={{ fontSize: 13, mr: 0.5, verticalAlign: 'middle' }} />
                          {product.boutique.address}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              )}

              <Divider sx={{ my: 1 }} />

              {/* Description */}
              <Box sx={{ 
                mb: 3, 
                flex: 1, 
                overflow: 'hidden', 
                display: 'flex', 
                flexDirection: 'column' 
              }}>
                <Typography variant="h6" gutterBottom>
                  Description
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
                    {product.description || 'Aucune description disponible'}
                  </Typography>
                </Box>
              </Box>

              {/* Actions - Section fixe en bas */}
              <Box sx={{ flexShrink: 0 }}>
                <Stack direction="row" spacing={2}>
                  {(product.boutique?.whatsapp || product.boutique?.phone || product.boutique?.user?.phone) && (
                    <Button
                      variant="contained"
                      size="large"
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
                 <IconButton color="primary">
                    <Favorite />
                  </IconButton>
                  <IconButton color="primary">
                    <Share />
                  </IconButton>
                </Stack>

                {/* <Stack direction="row" spacing={1} justifyContent="center" sx={{ mt: 2 }}>
                  <IconButton color="primary">
                    <Favorite />
                  </IconButton>
                  <IconButton color="primary">
                    <Share />
                  </IconButton>
                </Stack> */}
              </Box>
            </CardContent>
          </Card>
        </Grid>


        {/* 🖼️ Images - 65% sur desktop, 100% sur mobile */}
        <Grid item xs={12} md={7.8} sx={{ 
                   maxWidth: { md: '725px' },
          width: '100%'
        }}>
          <Card sx={{ 
            position: 'relative',
            width: '100%',
            height: '100%'
          }}>
            <Box sx={{ 
              position: 'relative',
              width: '100%',
              height: { xs: 300, md: 400 },
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <ImageCard
                src={currentImage}
                alt={product.name}
                height="100%"
                sx={{ 
                  borderRadius: 1,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              
              {/* Navigation */}
              {hasMultipleImages && (
                <>
                  <IconButton
                    onClick={handlePreviousImage}
                    sx={{
                      position: 'absolute',
                      left: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      bgcolor: 'rgba(255,255,255,0.9)',
                      '&:hover': { bgcolor: 'white' }
                    }}
                  >
                    <ChevronLeft />
                  </IconButton>
                  <IconButton
                    onClick={handleNextImage}
                    sx={{
                      position: 'absolute',
                      right: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      bgcolor: 'rgba(255,255,255,0.9)',
                      '&:hover': { bgcolor: 'white' }
                    }}
                  >
                    <ChevronRight />
                  </IconButton>
                </>
              )}

              {/* Indicateur */}
              {hasMultipleImages && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 8,
                    right: 8,
                    bgcolor: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    fontSize: '0.75rem',
                    fontWeight: 500
                  }}
                >
                  {currentImageIndex + 1} / {product.images.length}
                </Box>
              )}
            </Box>

            {/* Miniatures */}
            {hasMultipleImages && (
              <Box
                sx={{
                  p: 2,
                  display: 'flex',
                  gap: 1,
                  overflowX: 'auto',
                  borderTop: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'grey.50',
                  width: '100%'
                }}
              >
                {product.images.map((image, index) => (
                  <Box
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    sx={{
                      minWidth: 60,
                      height: 60,
                      borderRadius: 1,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: currentImageIndex === index
                        ? '2px solid #1976d2'
                        : '2px solid transparent',
                      opacity: currentImageIndex === index ? 1 : 0.7,
                      '&:hover': { opacity: 1 },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <ImageCard
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      height={60}
                      sx={{ width: '100%', height: '100%' }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Card>
        </Grid>


      </Grid>

    </Container>
  );
};

export default ProductDetail;