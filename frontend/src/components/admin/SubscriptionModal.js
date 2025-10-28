import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Alert,
  Typography,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete
} from '@mui/material';
import { subscriptionService } from '../../services/subscriptionService';
import { adminService } from '../../services/adminService';

const SubscriptionModal = ({ open, onClose, onSuccess, subscription = null }) => {
  const [formData, setFormData] = useState({
    user_id: '',
    formule_abonnement_id: '',
    description: '',
    prix: '',
    date_debut: '',
    date_fin: ''
  });
  const [vendors, setVendors] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingVendors, setLoadingVendors] = useState(false);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [error, setError] = useState('');
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    if (open) {
      loadVendors();
      loadPlans();
      setError('');
    }
  }, [open]);

  useEffect(() => {
    if (subscription && vendors.length > 0 && plans.length > 0) {
      // Définir les objets sélectionnés pour les Autocomplete
      const vendor = vendors.find(v => v.id === subscription.user_id);
      const plan = plans.find(p => p.id === subscription.formule_abonnement_id);
      
      setFormData({
        user_id: subscription.user_id || '',
        formule_abonnement_id: subscription.formule_abonnement_id || '',
        description: subscription.description || '',
        prix: plan ? plan.prix_formule || subscription.prix || '' : subscription.prix || '',
        date_debut: subscription.date_debut ? new Date(subscription.date_debut).toISOString().split('T')[0] : '',
        date_fin: subscription.date_fin ? new Date(subscription.date_fin).toISOString().split('T')[0] : ''
      });
      
      setSelectedVendor(vendor || null);
      setSelectedPlan(plan || null);
    } else if (!subscription) {
      setFormData({
        user_id: '',
        formule_abonnement_id: '',
        description: '',
        prix: '',
        date_debut: new Date().toISOString().split('T')[0],
        date_fin: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 1 an par défaut
      });
      setSelectedVendor(null);
      setSelectedPlan(null);
    }
  }, [subscription, vendors, plans]);

  const loadVendors = async () => {
    setLoadingVendors(true);
    try {
      const data = await adminService.getUsers({ role: 'VENDOR' });
      setVendors(data.users || []);
    } catch (err) {
      console.error('Erreur lors du chargement des vendeurs:', err);
      setVendors([]);
    } finally {
      setLoadingVendors(false);
    }
  };

  const loadPlans = async () => {
    setLoadingPlans(true);
    try {
      const data = await subscriptionService.getSubscriptionPlans();
      setPlans(data.plans || []);
    } catch (err) {
      console.error('Erreur lors du chargement des formules:', err);
      setPlans([]);
    } finally {
      setLoadingPlans(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleVendorChange = (event, newValue) => {
    setSelectedVendor(newValue);
    setFormData(prev => ({
      ...prev,
      user_id: newValue ? newValue.id : ''
    }));
  };

  const handlePlanChange = (event, newValue) => {
    setSelectedPlan(newValue);
    setFormData(prev => ({
      ...prev,
      formule_abonnement_id: newValue ? newValue.id : '',
      prix: newValue ? newValue.prix_formule || '' : '',
      description: newValue ? newValue.description || '' : ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (subscription) {
        // Modification d'un abonnement existant
        await subscriptionService.updateSubscription(subscription.id, formData);
        onSuccess('Abonnement modifié avec succès');
      } else {
        // Création d'un nouvel abonnement
        await subscriptionService.createSubscription(formData);
        onSuccess('Abonnement attribué avec succès');
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        {subscription ? 'Modifier l\'abonnement' : 'Attribuer un abonnement'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={vendors}
                value={selectedVendor}
                onChange={handleVendorChange}
                getOptionLabel={(option) => option ? `${option.name} (${option.email || option.phone})` : ''}
                isOptionEqualToValue={(option, value) => option?.id === value?.id}
                loading={loadingVendors}
                disabled={loadingVendors}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Vendeur"
                    required
                    placeholder="Rechercher un vendeur..."
                    helperText="Tapez pour rechercher un vendeur"
                  />
                )}
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    <Box>
                      <Typography variant="body1" fontWeight="medium">
                        {option.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {option.email || option.phone}
                      </Typography>
                    </Box>
                  </Box>
                )}
                noOptionsText={loadingVendors ? "Chargement des vendeurs..." : "Aucun vendeur trouvé"}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={plans}
                value={selectedPlan}
                onChange={handlePlanChange}
                getOptionLabel={(option) => option ? `${option.intitule} - ${option.nombre_boutique} boutiques, ${option.nombre_produit} produits` : ''}
                isOptionEqualToValue={(option, value) => option?.id === value?.id}
                loading={loadingPlans}
                disabled={loadingPlans}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Formule d'abonnement"
                    required
                    placeholder="Rechercher une formule..."
                    helperText="Tapez pour rechercher une formule"
                  />
                )}
                renderOption={(props, option) => (
                  <Box component="li" {...props}>
                    <Box>
                      <Typography variant="body1" fontWeight="medium">
                        {option.intitule}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {option.nombre_boutique} boutiques • {option.nombre_produit} produits
                      </Typography>
                      {option.description && (
                        <Typography variant="caption" color="text.secondary">
                          {option.description}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )}
                noOptionsText={loadingPlans ? "Chargement des formules..." : "Aucune formule trouvée"}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="description"
                label="Description de l'abonnement"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={2}
                fullWidth
                disabled={true}
                helperText="Description automatiquement remplie selon la formule choisie"
                sx={{
                  '& .MuiInputBase-input.Mui-disabled': {
                    WebkitTextFillColor: 'rgba(0, 0, 0, 0.6)',
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                name="prix"
                label="Prix de l'abonnement (FCFA)"
                type="number"
                value={formData.prix}
                fullWidth
                disabled
                inputProps={{ min: 0, step: 0.01 }}
                helperText={selectedPlan ? `Prix de la formule "${selectedPlan.intitule}"` : "Sélectionnez d'abord une formule"}
                sx={{
                  '& .MuiInputBase-input.Mui-disabled': {
                    color: 'success.main',
                    fontWeight: 'bold',
                    fontSize: '1.1rem'
                  },
                  '& .MuiInputLabel-root.Mui-disabled': {
                    color: 'text.secondary'
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                name="date_debut"
                label="Date de début"
                type="date"
                value={formData.date_debut}
                onChange={handleChange}
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                name="date_fin"
                label="Date de fin"
                type="date"
                value={formData.date_fin}
                onChange={handleChange}
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Sauvegarde...' : (subscription ? 'Modifier' : 'Attribuer')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default SubscriptionModal;
