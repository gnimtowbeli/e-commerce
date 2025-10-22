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

      <Grid container spacing={4}>
        {/* Images */}
        <Grid item xs={12} md={6}>
          <Card sx={{ position: 'relative' }}>
            <Box sx={{ position: 'relative' }}>
              <ImageCard
                src={currentImage}
                alt={product.name}
                height={400}
                sx={{ borderRadius: 1 }}
              />
              
              {/* Navigation images si plusieurs images */}
              {hasMultipleImages && (
                <>
                  <IconButton
                    onClick={handlePreviousImage}
                    sx={{
                      position: 'absolute',
                      left: 8,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      bgcolor: 'rgba(255,255,255,0.8)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' }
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
                      bgcolor: 'rgba(255,255,255,0.8)',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.9)' }
                    }}
                  >
                    <ChevronRight />
                  </IconButton>
                </>
              )}

              {/* Indicateur d'images multiples */}
              {hasMultipleImages && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 8,
                    right: 8,
                    bgcolor: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    px: 1,
                    py: 0.5,
                    borderRadius: 1,
                    fontSize: '0.75rem'
                  }}
                >
                  {currentImageIndex + 1} / {product.images.length}
                </Box>
              )}
            </Box>

            {/* Miniatures des images */}
            {hasMultipleImages && (
              <Box sx={{ p: 2, display: 'flex', gap: 1, overflowX: 'auto' }}>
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
                      border: currentImageIndex === index ? '2px solid #1976d2' : '2px solid transparent',
                      opacity: currentImageIndex === index ? 1 : 0.7,
                      '&:hover': { opacity: 1 }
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

        {/* Informations produit */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Stack spacing={3}>
                {/* Titre et catégorie */}
                <Box>
                  <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                    {product.name}
                  </Typography>
                  {product.category && (
                    <Chip label={product.category} color="primary" variant="outlined" />
                  )}
                </Box>

                {/* Prix et stock */}
                <Box>
                  <Typography variant="h3" color="primary.main" sx={{ fontWeight: 700 }}>
                    {product.price}€
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Stock: {product.stockQuantity || 0} unités
                  </Typography>
                </Box>

                {/* Description */}
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Description
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {product.description || 'Aucune description disponible'}
                  </Typography>
                </Box>

                {/* Boutique info */}
                {product.boutique && (
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Vendu par
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <Store />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {product.boutique.name}
                        </Typography>
                        {product.boutique.address && (
                          <Typography variant="body2" color="text.secondary">
                            <LocationOn sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                            {product.boutique.address}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                )}

                <Divider />

                {/* Actions */}
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<ShoppingCart />}
                    disabled={product.stockQuantity === 0}
                    sx={{ flexGrow: 1 }}
                  >
                    Ajouter au panier
                  </Button>
                  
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
                </Stack>

                {/* Actions secondaires */}
                <Stack direction="row" spacing={1} justifyContent="center">
                  <IconButton color="primary">
                    <Favorite />
                  </IconButton>
                  <IconButton color="primary">
                    <Share />
                  </IconButton>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Informations boutique détaillées */}
      {product.boutique && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              Informations du vendeur
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Store color="primary" />
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {product.boutique.name}
                    </Typography>
                  </Box>
                  
                  {product.boutique.address && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LocationOn color="action" />
                      <Typography variant="body2">{product.boutique.address}</Typography>
                    </Box>
                  )}
                  
                  {product.boutique.phone && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Phone color="action" />
                      <Typography variant="body2">{product.boutique.phone}</Typography>
                    </Box>
                  )}
                  
                  {product.boutique.user?.email && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Email color="action" />
                      <Typography variant="body2">{product.boutique.user.email}</Typography>
                    </Box>
                  )}
                </Stack>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="outlined"
                    startIcon={<Store />}
                    onClick={() => navigate('/boutiques')}
                    fullWidth
                  >
                    Voir la boutique
                  </Button>
                  
                  {(product.boutique?.whatsapp || product.boutique?.phone || product.boutique?.user?.phone) && (
                    <Button
                      variant="contained"
                      startIcon={<WhatsApp />}
                      onClick={handleWhatsAppClick}
                      sx={{ 
                        bgcolor: '#25D366',
                        '&:hover': { bgcolor: '#128C7E' }
                      }}
                      fullWidth
                    >
                      Contacter
                    </Button>
                  )}
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default ProductDetail;