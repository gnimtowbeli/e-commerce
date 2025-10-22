import React, { useState } from 'react';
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

const Annonces = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [anchorEl, setAnchorEl] = useState(null);

  const categories = [
    { id: 'all', label: 'Toutes', count: 156 },
    { id: 'electronics', label: 'Électronique', count: 45 },
    { id: 'fashion', label: 'Mode', count: 32 },
    { id: 'home', label: 'Maison', count: 28 },
    { id: 'sports', label: 'Sport', count: 23 },
    { id: 'automotive', label: 'Auto', count: 18 },
    { id: 'books', label: 'Livres', count: 10 }
  ];

  const annonces = [
    {
      id: 1,
      title: 'iPhone 14 Pro Max 256GB - Neuf',
      category: 'electronics',
      price: 899,
      originalPrice: 1199,
      image: 'https://via.placeholder.com/400x300',
      location: 'Paris 15ème',
      date: 'Il y a 2h',
      views: 1247,
      likes: 89,
      seller: {
        name: 'TechStore Pro',
        avatar: 'TS',
        verified: true,
        rating: 4.8
      },
      description: 'iPhone 14 Pro Max 256GB en parfait état, jamais utilisé. Facture et garantie incluses.',
      featured: true,
      urgent: false
    },
    {
      id: 2,
      title: 'Sac Louis Vuitton Neverfull MM',
      category: 'fashion',
      price: 450,
      originalPrice: 650,
      image: 'https://via.placeholder.com/400x300',
      location: 'Lyon 2ème',
      date: 'Il y a 4h',
      views: 892,
      likes: 156,
      seller: {
        name: 'Fashion Hub',
        avatar: 'FH',
        verified: true,
        rating: 4.6
      },
      description: 'Sac Louis Vuitton Neverfull MM en cuir authentique. Excellent état.',
      featured: false,
      urgent: true
    },
    {
      id: 3,
      title: 'Canapé 3 places en cuir',
      category: 'home',
      price: 1200,
      originalPrice: 1800,
      image: 'https://via.placeholder.com/400x300',
      location: 'Marseille 8ème',
      date: 'Il y a 6h',
      views: 634,
      likes: 42,
      seller: {
        name: 'Home & Garden',
        avatar: 'HG',
        verified: true,
        rating: 4.7
      },
      description: 'Canapé 3 places en cuir marron, très confortable. Parfait état.',
      featured: true,
      urgent: false
    },
    {
      id: 4,
      title: 'Vélo électrique Trek Powerfly 5',
      category: 'sports',
      price: 2200,
      originalPrice: 2800,
      image: 'https://via.placeholder.com/400x300',
      location: 'Toulouse Centre',
      date: 'Il y a 8h',
      views: 445,
      likes: 67,
      seller: {
        name: 'SportMax',
        avatar: 'SM',
        verified: false,
        rating: 4.5
      },
      description: 'Vélo électrique Trek Powerfly 5, 500km au compteur. Entretien récent.',
      featured: false,
      urgent: false
    },
    {
      id: 5,
      title: 'MacBook Pro M2 13" 512GB',
      category: 'electronics',
      price: 1400,
      originalPrice: 1800,
      image: 'https://via.placeholder.com/400x300',
      location: 'Nice Centre',
      date: 'Il y a 12h',
      views: 1123,
      likes: 134,
      seller: {
        name: 'TechStore Pro',
        avatar: 'TS',
        verified: true,
        rating: 4.8
      },
      description: 'MacBook Pro M2 13" avec 512GB SSD. Utilisé 6 mois, excellent état.',
      featured: true,
      urgent: false
    },
    {
      id: 6,
      title: 'Montre Rolex Submariner',
      category: 'fashion',
      price: 8500,
      originalPrice: 12000,
      image: 'https://via.placeholder.com/400x300',
      location: 'Cannes',
      date: 'Il y a 1j',
      views: 2341,
      likes: 289,
      seller: {
        name: 'Luxury Time',
        avatar: 'LT',
        verified: true,
        rating: 4.9
      },
      description: 'Montre Rolex Submariner authentique avec certificat. Collection privée.',
      featured: false,
      urgent: true
    }
  ];

  const filteredAnnonces = annonces.filter(annonce => {
    const matchesSearch = annonce.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         annonce.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || annonce.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
      <Grid container spacing={4}>
        {filteredAnnonces.map((annonce) => (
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
                  image={annonce.image}
                  alt={annonce.title}
                  sx={{ objectFit: 'cover' }}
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
                  {annonce.featured && (
                    <Chip 
                      icon={<Star />} 
                      label="Featured" 
                      color="primary" 
                      size="small" 
                    />
                  )}
                  {annonce.urgent && (
                    <Chip 
                      icon={<FlashOn />} 
                      label="Urgent" 
                      color="error" 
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
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  {annonce.title}
                </Typography>
                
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

                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Avatar sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
                      {annonce.seller.avatar}
                    </Avatar>
                    <Typography variant="body2" sx={{ flexGrow: 1 }}>
                      {annonce.seller.name}
                    </Typography>
                    {annonce.seller.verified && (
                      <Chip label="Vérifié" color="success" size="small" />
                    )}
                  </Stack>
                </Box>

                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                  <Box>
                    <Typography variant="h5" color="primary.main" sx={{ fontWeight: 700 }}>
                      {annonce.price}€
                    </Typography>
                    {annonce.originalPrice && (
                      <Typography variant="body2" color="text.secondary" sx={{ textDecoration: 'line-through' }}>
                        {annonce.originalPrice}€
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {annonce.location}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Schedule sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {annonce.date}
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Stack direction="row" spacing={2}>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Visibility sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {annonce.views}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Favorite sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {annonce.likes}
                      </Typography>
                    </Stack>
                  </Stack>
                  <Button variant="contained" size="small">
                    Voir détails
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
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
