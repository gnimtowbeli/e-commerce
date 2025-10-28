import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Box,
  Stack,
  Chip,
  Button,
  TextField,
  InputAdornment,
  Avatar,
  Badge,
  Tabs,
  Tab,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Search,
  FilterList,
  MoreVert,
  Visibility,
  Favorite,
  Share,
  LocationOn,
  Schedule,
  Person,
  TrendingUp,
  FlashOn,
  Star
} from '@mui/icons-material';
import annonceService from '../services/annonceService';

const Annonces = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [anchorEl, setAnchorEl] = useState(null);
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    { id: 'all', label: 'Toutes', count: 156 },
    { id: 'electronics', label: 'Électronique', count: 45 },
    { id: 'fashion', label: 'Mode', count: 32 },
    { id: 'home', label: 'Maison', count: 28 },
    { id: 'sports', label: 'Sport', count: 23 },
    { id: 'automotive', label: 'Auto', count: 18 },
    { id: 'books', label: 'Livres', count: 10 }
  ];

  // Fonction pour charger les annonces
  const loadAds = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('Loading ads...');
      const data = await annonceService.getAds({ 
        limit: 50 
      });
      console.log('Ads loaded:', data);
      setAds(data.ads || []);
    } catch (err) {
      setError('Erreur lors du chargement des annonces');
      console.error('Error loading ads:', err);
      console.error('Error details:', err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  // Charger les annonces au montage du composant
  useEffect(() => {
    loadAds();
  }, []);

  // Fonction pour filtrer et trier les annonces
  const getFilteredAnnonces = () => {
    let filtered = ads.filter(ad => ad.isActive);
    
    // Filtrage par recherche
    if (searchQuery) {
      filtered = filtered.filter(ad => 
        ad.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ad.description && ad.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Tri par ordre décroissant (plus récent en premier)
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return filtered;
  };

  const filteredAnnonces = getFilteredAnnonces();

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h2" gutterBottom sx={{ fontWeight: 700 }}>
          Annonces
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Découvrez les meilleures offres de nos vendeurs partenaires
        </Typography>
      </Box>

      {/* Search and Filters */}
      <Card sx={{ p: 3, mb: 4 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <TextField
            placeholder="Rechercher une annonce..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
            sx={{ flexGrow: 1, maxWidth: 400 }}
          />
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {categories.map((category) => (
              <Chip
                key={category.id}
                label={`${category.label} (${category.count})`}
                variant={selectedCategory === category.id ? 'filled' : 'outlined'}
                color={selectedCategory === category.id ? 'primary' : 'default'}
                onClick={() => setSelectedCategory(category.id)}
                sx={{ mb: 1 }}
              />
            ))}
          </Stack>
          <IconButton onClick={handleMenuClick}>
            <FilterList />
          </IconButton>
        </Stack>
      </Card>

      {/* Results Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          {filteredAnnonces.length} annonce{filteredAnnonces.length > 1 ? 's' : ''} trouvée{filteredAnnonces.length > 1 ? 's' : ''}
        </Typography>
        <Stack direction="row" spacing={1}>
          <Chip label="Nouveautés" color="primary" variant="outlined" />
          <Chip label="Prix réduits" variant="outlined" />
          <Chip label="Vendeurs vérifiés" variant="outlined" />
        </Stack>
      </Box>

      {/* Annonces Grid */}
      <Grid container spacing={4} sx={{display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gridAutoRows: '1fr'}}>
        {loading ? (
          <Grid item xs={12}>
            <Typography variant="h6" textAlign="center" sx={{ py: 4 }}>
              Chargement des annonces...
            </Typography>
          </Grid>
        ) : error ? (
          <Grid item xs={12}>
            <Typography variant="h6" color="error" textAlign="center" sx={{ py: 4 }}>
              {error}
            </Typography>
          </Grid>
        ) : filteredAnnonces.length === 0 ? (
          <Grid item xs={12}>
            <Typography variant="h6" textAlign="center" sx={{ py: 4 }}>
              Aucune annonce trouvée
            </Typography>
          </Grid>
        ) : (
          filteredAnnonces.map((annonce) => (
          <Grid item xs={12} sm={6} md={4} key={annonce.id}>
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
                     image={annonce.imageUrl}
                  alt={annonce.title}
                     sx={{ objectFit: 'cover', cursor: 'pointer' }}
                     onClick={() => navigate(`/annonces/${annonce.id}`)}
                />
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    display: 'flex',
                    gap: 1
                  }}
                >
                  {annonce.isActive && (
                    <Chip 
                      label="Active" 
                      color="success" 
                      size="small" 
                    />
                  )}
                </Box>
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
                      bgcolor: 'rgba(255,255,255,0.9)',
                      '&:hover': { bgcolor: 'white' }
                    }}
                  >
                    <Favorite fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.9)',
                      '&:hover': { bgcolor: 'white' }
                    }}
                  >
                    <Share fontSize="small" />
                  </IconButton>
                </Box>
                {annonce.originalPrice && (
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 8,
                      right: 8,
                      bgcolor: 'error.main',
                      color: 'white',
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      fontSize: '0.75rem',
                      fontWeight: 'bold'
                    }}
                  >
                    -{Math.round((1 - annonce.price / annonce.originalPrice) * 100)}%
                  </Box>
                )}
              </Box>

              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                 <Typography 
                   variant="h6" 
                   gutterBottom 
                   sx={{ 
                     fontWeight: 600, 
                     cursor: 'pointer',
                     '&:hover': { color: 'primary.main' }
                   }}
                   onClick={() => navigate(`/annonces/${annonce.id}`)}
                 >
                  {annonce.title}
                </Typography>
                
                {annonce.description && (
                <Typography 
                  variant="body2" 
                  color="text.secondary" 
                  paragraph
                  sx={{ 
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    flexGrow: 1
                  }}
                >
                  {annonce.description}
                </Typography>
                )}

                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                  <Box sx={{ flexGrow: 1 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Schedule sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {new Date(annonce.createdAt).toLocaleDateString()}
                      </Typography>
                    </Stack>
                    {annonce.targetUrl && (
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="body2" color="primary">
                          <a href={annonce.targetUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                            Voir l'annonce
                          </a>
                      </Typography>
                    </Stack>
                    )}
                  </Box>
                </Stack>

                 <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 2 }}>
                   <Button 
                     variant="contained" 
                     size="small" 
                     fullWidth
                     onClick={() => navigate(`/annonces/${annonce.id}`)}
                   >
                     Voir l'annonce
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          ))
        )}
      </Grid>

      {filteredAnnonces.length === 0 && (
        <Box textAlign="center" sx={{ py: 8 }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Aucune annonce trouvée
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Essayez de modifier vos critères de recherche
          </Typography>
        </Box>
      )}

      {/* Filter Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem>Trier par prix croissant</MenuItem>
        <MenuItem>Trier par prix décroissant</MenuItem>
        <MenuItem>Trier par date</MenuItem>
        <MenuItem>Trier par popularité</MenuItem>
      </Menu>
    </Container>
  );
};

export default Annonces;
