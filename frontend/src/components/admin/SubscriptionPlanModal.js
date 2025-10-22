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
  FormControlLabel,
  Switch
} from '@mui/material';
import { subscriptionService } from '../../services/subscriptionService';

const SubscriptionPlanModal = ({ open, onClose, onSuccess, plan = null }) => {
  const [formData, setFormData] = useState({
    code: '',
    intitule: '',
    description: '',
    nombre_boutique: '',
    nombre_produit: '',
    prix_formule: '',
    statut: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      if (plan) {
        setFormData({
          code: plan.code || '',
          intitule: plan.intitule || '',
          description: plan.description || '',
          nombre_boutique: plan.nombre_boutique || '',
          nombre_produit: plan.nombre_produit || '',
          prix_formule: plan.prix_formule || '',
          statut: plan.statut !== false
        });
      } else {
        setFormData({
          code: '',
          intitule: '',
          description: '',
          nombre_boutique: '',
          nombre_produit: '',
          prix_formule: '',
          statut: true
        });
      }
      setError('');
    }
  }, [plan, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (plan) {
        await subscriptionService.updateSubscriptionPlan(plan.id, formData);
        onSuccess('Formule d\'abonnement modifiée avec succès');
      } else {
        await subscriptionService.createSubscriptionPlan(formData);
        onSuccess('Formule d\'abonnement créée avec succès');
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {plan ? 'Modifier la formule d\'abonnement' : 'Créer une formule d\'abonnement'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                name="code"
                label="Code de la formule"
                value={formData.code}
                onChange={handleChange}
                required
                fullWidth
                helperText="Code unique pour identifier la formule"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                name="intitule"
                label="Intitulé"
                value={formData.intitule}
                onChange={handleChange}
                required
                fullWidth
                helperText="Nom de la formule d'abonnement"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="description"
                label="Description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
                fullWidth
                helperText="Description détaillée de la formule"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                name="nombre_boutique"
                label="Nombre de boutiques autorisées"
                type="number"
                value={formData.nombre_boutique}
                onChange={handleChange}
                required
                fullWidth
                inputProps={{ min: 0 }}
                helperText="Nombre maximum de boutiques que peut créer le vendeur"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                name="nombre_produit"
                label="Nombre de produits autorisés"
                type="number"
                value={formData.nombre_produit}
                onChange={handleChange}
                required
                fullWidth
                inputProps={{ min: 0 }}
                helperText="Nombre maximum de produits que peut créer le vendeur"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                name="prix_formule"
                label="Prix de la formule (FCFA)"
                type="number"
                value={formData.prix_formule}
                onChange={handleChange}
                required
                fullWidth
                inputProps={{ min: 0, step: 0.01 }}
                helperText="Prix de base de cette formule d'abonnement"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.statut}
                    onChange={(e) => setFormData(prev => ({ ...prev, statut: e.target.checked }))}
                    color="primary"
                  />
                }
                label="Formule active"
                helperText="Désactivez cette option pour rendre la formule indisponible"
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Sauvegarde...' : (plan ? 'Modifier' : 'Créer')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default SubscriptionPlanModal;
