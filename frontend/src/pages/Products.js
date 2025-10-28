import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  Rating,
  IconButton,
  Badge,
  Skeleton
} from '@mui/material';
import {
  Search,
  FilterList,
  Favorite,
  ShoppingCart,
  Star,
  WhatsApp
} from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import ImageCard from '../components/ImageCard';

const Products = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchProducts();
  }, [search, category, sortBy]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getProducts({ search, category, sortBy });
      setProducts(response.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const ProductSkeleton = () => (
    <Card>
      <Skeleton variant="rectangular" height={200} />
      <CardContent>
        <Skeleton variant="text" height={32} />
        <Skeleton variant="text" height={20} />
        <Skeleton variant="text" height={20} />
        <Skeleton variant="rectangular" height={36} sx={{ mt: 2 }} />
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
          Nos Produits
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Découvrez notre sélection de produits de qualité
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 4, p: 3 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <Box sx={{ flexGrow: 1, display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              placeholder="Rechercher des produits..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ color: 'text.secondary', mr: 1 }} />
              }}
              sx={{ flexGrow: 1, maxWidth: 400 }}
            />
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={category}
                label="Catégorie"
                onChange={(e) => setCategory(e.target.value)}
              >
                <MenuItem value="">Toutes</MenuItem>
                <MenuItem value="Électronique">Électronique</MenuItem>
                <MenuItem value="Mode">Mode</MenuItem>
                <MenuItem value="Maison">Maison</MenuItem>
                <MenuItem value="Sport">Sport</MenuItem>
                <MenuItem value="Beauté">Beauté</MenuItem>
                <MenuItem value="Livre">Livre</MenuItem>
                <MenuItem value="Jouets">Jouets</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Trier par</InputLabel>
              <Select
                value={sortBy}
                label="Trier par"
                onChange={(e) => setSortBy(e.target.value)}
              >
                <MenuItem value="newest">Plus récents</MenuItem>
                <MenuItem value="price-low">Prix croissant</MenuItem>
                <MenuItem value="price-high">Prix décroissant</MenuItem>
                <MenuItem value="rating">Mieux notés</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Stack>
      </Card>

      {/* Results */}
      {loading ? (
        <Grid container spacing={3}>
          {[...Array(6)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <ProductSkeleton />
            </Grid>
          ))}
        </Grid>
      ) : products.length === 0 ? (
        <Box textAlign="center" sx={{ py: 8 }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Aucun produit trouvé
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Essayez de modifier vos critères de recherche
          </Typography>
        </Box>
      ) : (
        <>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              {products.length} produit{products.length > 1 ? 's' : ''} trouvé{products.length > 1 ? 's' : ''}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Chip label="Nouveautés" color="primary" variant="outlined" />
              <Chip label="Populaires" variant="outlined" />
            </Stack>
          </Box>

          <Grid container spacing={3} sx={{ display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gridAutoRows: '1fr' }}>
            {products.map((product) => (
              <Grid item xs={12} sm={6} lg={3} key={product.id}>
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
                    <ImageCard
                      src={product.images?.[0]}
                      alt={product.name}
                      height={200}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        display: 'flex',
                        gap: 1
                      }}
                    >
                      <IconButton
                        size="small"
                        sx={{
                          bgcolor: 'white',
                          '&:hover': { bgcolor: 'grey.100' }
                        }}
                      >
                        <Favorite fontSize="small" />
                      </IconButton>
                    </Box>
                    {product.stockQuantity === 0 && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          bgcolor: 'rgba(0,0,0,0.5)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <Chip label="Rupture de stock" color="error" />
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
                    
                    <Box sx={{ mb: 2 }}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Rating value={4.5} precision={0.1} size="small" readOnly />
                        <Typography variant="body2" color="text.secondary">
                          (24)
                        </Typography>
                      </Stack>
                    </Box>

                    <Box sx={{ mt: 'auto' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Typography variant="h5" color="primary.main" sx={{ fontWeight: 700 }}>
                          {product.price}€
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Stock: {product.stockQuantity || 0}
                        </Typography>
                      </Box>
                      
                      <Stack direction="row" spacing={1}>
                        <Button
                          variant="outlined"
                          fullWidth
                          startIcon={<ShoppingCart />}
                          onClick={() => navigate(`/products/${product.id}`)}
                          disabled={product.stockQuantity === 0}
                        >
                          Voir détails
                        </Button>
                        {(product.boutique?.whatsapp || product.boutique?.phone || product.boutique?.user?.phone) && (
                          <Button
                            variant="contained"
                            fullWidth
                            startIcon={<WhatsApp />}
                            onClick={() => {
                              // Priorité: whatsapp de boutique > phone de boutique > phone d'utilisateur
                              const phoneNumber = (product.boutique?.whatsapp || product.boutique?.phone || product.boutique?.user?.phone).replace(/\D/g, '');
                              const message = `Bonjour, je suis intéressé par le produit "${product.name}" de ${product.boutique?.name || 'votre boutique'}`;
                              window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
                            }}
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
            ))}
          </Grid>
        </>
      )}
    </Container>
  );
};

export default Products;
