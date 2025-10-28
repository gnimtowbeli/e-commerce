import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardMedia,
  CardContent,
  Button,
  Chip,
  Stack,
  Divider,
  IconButton,
  Breadcrumbs,
  Link,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  Share,
  Favorite,
  Schedule,
  Visibility,
  Launch
} from '@mui/icons-material';
import annonceService from '../services/annonceService';

const AnnonceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [annonce, setAnnonce] = useState(null);
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnnonceAndData = async () => {
      try {
        setLoading(true);
        // Récupérer l'annonce actuelle
        const annonceData = await annonceService.getAd(id);
        setAnnonce(annonceData.ad);
        
        // Récupérer la liste des annonces pour la navigation
        const annoncesData = await annonceService.getAds({ limit: 100 });
        setAnnonces(annoncesData.ads || []);
        
        setError('');
      } catch (err) {
        console.error('Erreur lors du chargement de l\'annonce:', err);
        setError('Annonce non trouvée');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAnnonceAndData();
    }
  }, [id]);

  // Navigation entre annonces
  const getCurrentAnnonceIndex = () => {
    return annonces.findIndex(a => a.id === id);
  };

  const getPreviousAnnonce = () => {
    const currentIndex = getCurrentAnnonceIndex();
    if (currentIndex > 0) {
      return annonces[currentIndex - 1];
    }
    return null;
  };

  const getNextAnnonce = () => {
    const currentIndex = getCurrentAnnonceIndex();
    if (currentIndex < annonces.length - 1) {
      return annonces[currentIndex + 1];
    }
    return null;
  };

  const handlePreviousAnnonce = () => {
    const previousAnnonce = getPreviousAnnonce();
    if (previousAnnonce) {
      navigate(`/annonces/${previousAnnonce.id}`);
    }
  };

  const handleNextAnnonce = () => {
    const nextAnnonce = getNextAnnonce();
    if (nextAnnonce) {
      navigate(`/annonces/${nextAnnonce.id}`);
    }
  };

  // Raccourcis clavier pour la navigation
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'ArrowLeft' && getPreviousAnnonce()) {
        handlePreviousAnnonce();
      } else if (event.key === 'ArrowRight' && getNextAnnonce()) {
        handleNextAnnonce();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [annonces, id]);

  const handleBack = () => {
    navigate('/annonces');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: annonce?.title,
        text: annonce?.description,
        url: window.location.href,
      });
    } else {
      // Fallback: copier l'URL dans le presse-papiers
      navigator.clipboard.writeText(window.location.href);
      alert('Lien copié dans le presse-papiers !');
    }
  };

  const handleVisitTarget = () => {
    if (annonce?.targetUrl) {
      window.open(annonce.targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button onClick={handleBack} sx={{ mt: 2 }}>
          Retour aux annonces
        </Button>
      </Container>
    );
  }

  if (!annonce) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          Annonce non trouvée
        </Typography>
        <Button onClick={handleBack} sx={{ mt: 2 }}>
          Retour aux annonces
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 3 }}>
        <Link
          component="button"
          variant="body2"
          onClick={() => navigate('/')}
          sx={{ textDecoration: 'none' }}
        >
          Accueil
        </Link>
        <Link
          component="button"
          variant="body2"
          onClick={() => navigate('/annonces')}
          sx={{ textDecoration: 'none' }}
        >
          Annonces
        </Link>
        <Typography variant="body2" color="text.primary">
          {annonce.title}
        </Typography>
      </Breadcrumbs>

      {/* Header avec bouton retour */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={handleBack} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Détails de l'annonce
        </Typography>
        <Stack direction="row" spacing={1}>
          <IconButton onClick={handleShare} color="primary">
            <Share />
          </IconButton>
          <IconButton color="error">
            <Favorite />
          </IconButton>
        </Stack>
      </Box>

      {/* Navigation entre annonces */}
      {annonces.length > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={handlePreviousAnnonce}
            disabled={!getPreviousAnnonce()}
            sx={{ minWidth: 120 }}
          >
            Précédent
          </Button>
          
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {getCurrentAnnonceIndex() + 1} sur {annonces.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Utilisez ← → pour naviguer
            </Typography>
          </Box>
          
          <Button
            variant="outlined"
            endIcon={<ArrowForward />}
            onClick={handleNextAnnonce}
            disabled={!getNextAnnonce()}
            sx={{ minWidth: 120 }}
          >
            Suivant
          </Button>
        </Box>
      )}

      {/* Contenu principal */}
      <Card sx={{ mb: 4 }}>
        <CardMedia
          component="img"
          height="400"
          image={annonce.imageUrl}
          alt={annonce.title}
          sx={{ objectFit: 'cover' }}
        />
        
        <CardContent sx={{ p: 4 }}>
          {/* Titre et statut */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ flexGrow: 1, mr: 2 }}>
              {annonce.title}
            </Typography>
            <Stack direction="row" spacing={1}>
              {annonce.isActive && (
                <Chip 
                  label="Active" 
                  color="success" 
                  variant="filled"
                />
              )}
            </Stack>
          </Box>

          {/* Description */}
          {annonce.description && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Description
              </Typography>
              <Typography variant="body1" paragraph>
                {annonce.description}
              </Typography>
            </Box>
          )}

          <Divider sx={{ my: 3 }} />

          {/* Informations de l'annonce */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Informations
            </Typography>
            <Stack spacing={2}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Schedule sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  Publiée le {new Date(annonce.createdAt).toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Typography>
              </Box>
              
              {annonce.startDate && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Visibility sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    Début: {new Date(annonce.startDate).toLocaleDateString('fr-FR')}
                  </Typography>
                </Box>
              )}
              
              {annonce.endDate && (
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Visibility sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="body2" color="text.secondary">
                    Fin: {new Date(annonce.endDate).toLocaleDateString('fr-FR')}
                  </Typography>
                </Box>
              )}
            </Stack>
          </Box>

          {/* Bouton d'action */}
          {annonce.targetUrl && (
            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<Launch />}
                onClick={handleVisitTarget}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  borderRadius: 2
                }}
              >
                Voir l'annonce
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Actions supplémentaires */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 4 }}>
        <Button
          variant="outlined"
          onClick={handleBack}
          sx={{ px: 4 }}
        >
          Retour aux annonces
        </Button>
        <Button
          variant="contained"
          onClick={handleShare}
          startIcon={<Share />}
          sx={{ px: 4 }}
        >
          Partager
        </Button>
      </Box>
    </Container>
  );
};

export default AnnonceDetails;
