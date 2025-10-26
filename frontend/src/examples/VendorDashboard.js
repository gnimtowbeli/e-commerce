import React from 'react';
import { 
  Card, 
  CardContent, 
  Typography, 
  Grid, 
  Box, 
  Button,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import useVendorBoutiques from '../hooks/useVendorBoutiques';

const VendorDashboard = ({ vendorId }) => {
  const {
    loading,
    error,
    count,
    boutiques,
    hasBoutiques,
    fetchCount,
    fetchBoutiques,
    fetchStats,
    refresh
  } = useVendorBoutiques(vendorId);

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
        Tableau de Bord Vendeur
      </Typography>

      {/* Statistiques rapides */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Nombre de Boutiques
              </Typography>
              <Typography variant="h4">
                {count}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Boutiques Actives
              </Typography>
              <Typography variant="h4">
                {boutiques.filter(b => b.isActive).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Produits
              </Typography>
              <Typography variant="h4">
                {boutiques.reduce((total, b) => total + (b.products?.length || 0), 0)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Statut
              </Typography>
              <Chip 
                label={hasBoutiques ? "Actif" : "Aucune boutique"} 
                color={hasBoutiques ? "success" : "default"}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Actions */}
      <Box mb={3}>
        <Grid container spacing={2}>
          <Grid item>
            <Button 
              variant="outlined" 
              onClick={fetchCount}
              disabled={loading}
            >
              Actualiser le Compteur
            </Button>
          </Grid>
          <Grid item>
            <Button 
              variant="outlined" 
              onClick={fetchBoutiques}
              disabled={loading}
            >
              Charger les Boutiques
            </Button>
          </Grid>
          <Grid item>
            <Button 
              variant="contained" 
              onClick={refresh}
              disabled={loading}
            >
              Actualiser Tout
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Liste des boutiques */}
      {hasBoutiques && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Mes Boutiques ({boutiques.length})
            </Typography>
            <Grid container spacing={2}>
              {boutiques.map((boutique) => (
                <Grid item xs={12} sm={6} md={4} key={boutique.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {boutique.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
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
      {!hasBoutiques && !loading && (
        <Alert severity="info">
          Vous n'avez pas encore de boutique. Créez votre première boutique pour commencer à vendre !
        </Alert>
      )}
    </Box>
  );
};

export default VendorDashboard;

