import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Grid, 
  Box, 
  Chip, 
  CircularProgress,
  Alert 
} from '@mui/material';
import boutiqueService from '../services/boutiqueService';

const VendorBoutiquesExample = ({ vendorId }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [boutiques, setBoutiques] = useState([]);
  const [count, setCount] = useState(0);

  // Exemple 1: Récupérer seulement le nombre de boutiques
  const fetchBoutiqueCount = async () => {
    try {
      setLoading(true);
      const data = await boutiqueService.countBoutiqueByVendorId(vendorId);
      setCount(data.boutiqueCount);
      console.log('Nombre de boutiques:', data.boutiqueCount);
    } catch (error) {
      setError('Erreur lors de la récupération du nombre de boutiques');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Exemple 2: Récupérer toutes les boutiques d'un vendeur
  const fetchVendorBoutiques = async () => {
    try {
      setLoading(true);
      const data = await boutiqueService.getBoutiquesByVendorId(vendorId);
      setBoutiques(data.boutiques);
      console.log('Boutiques du vendeur:', data.boutiques);
    } catch (error) {
      setError('Erreur lors de la récupération des boutiques');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Exemple 3: Récupérer les statistiques complètes (nombre + détails)
  const fetchVendorStats = async () => {
    try {
      setLoading(true);
      const data = await boutiqueService.getVendorStats(vendorId);
      setStats(data);
      setCount(data.count);
      setBoutiques(data.boutiques);
      console.log('Statistiques complètes:', data);
    } catch (error) {
      setError('Erreur lors de la récupération des statistiques');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Exemple 4: Récupérer les limites d'abonnement
  const fetchSubscriptionLimits = async () => {
    try {
      const data = await boutiqueService.getSubscriptionLimits();
      console.log('Limites d\'abonnement:', data);
    } catch (error) {
      console.error('Erreur lors de la récupération des limites:', error);
    }
  };

  useEffect(() => {
    if (vendorId) {
      // Charger les statistiques complètes au montage
      fetchVendorStats();
    }
  }, [vendorId]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Gestion des Boutiques du Vendeur
      </Typography>

      {/* Statistiques générales */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Statistiques
          </Typography>
          <Typography variant="body1">
            Nombre total de boutiques: <strong>{count}</strong>
          </Typography>
          {stats && (
            <Typography variant="body2" color="text.secondary">
              Dernière mise à jour: {new Date().toLocaleString()}
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Boutons d'action */}
      <Box mb={3}>
        <Grid container spacing={2}>
          <Grid item>
            <button onClick={fetchBoutiqueCount}>
              Récupérer le nombre seulement
            </button>
          </Grid>
          <Grid item>
            <button onClick={fetchVendorBoutiques}>
              Récupérer les boutiques
            </button>
          </Grid>
          <Grid item>
            <button onClick={fetchVendorStats}>
              Statistiques complètes
            </button>
          </Grid>
          <Grid item>
            <button onClick={fetchSubscriptionLimits}>
              Limites d'abonnement
            </button>
          </Grid>
        </Grid>
      </Box>

      {/* Liste des boutiques */}
      {boutiques.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Boutiques du Vendeur ({boutiques.length})
            </Typography>
            <Grid container spacing={2}>
              {boutiques.map((boutique) => (
                <Grid item xs={12} sm={6} md={4} key={boutique.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {boutique.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {boutique.description}
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        {boutique.address}, {boutique.quartier}
                      </Typography>
                      <Box mt={1}>
                        <Chip 
                          label={boutique.isActive ? 'Active' : 'Inactive'} 
                          color={boutique.isActive ? 'success' : 'default'}
                          size="small"
                        />
                        {boutique.products && (
                          <Chip 
                            label={`${boutique.products.length} produits`} 
                            color="primary"
                            size="small"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Message si aucune boutique */}
      {boutiques.length === 0 && !loading && (
        <Alert severity="info">
          Aucune boutique trouvée pour ce vendeur.
        </Alert>
      )}
    </Box>
  );
};

export default VendorBoutiquesExample;

