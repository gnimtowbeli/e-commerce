import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  FormControlLabel,
  Switch,
  Alert
} from '@mui/material';
import formuleAbonnementService from '../../services/formuleAbonnementService';

const FormuleAbonnementModal = ({ open, onClose, onSuccess, formule = null }) => {
  const [formData, setFormData] = useState({
    code: '',
    libelle: '',
    description: '',
    prix: '',
    nombreProduit: 0,
    statut: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (formule) {
      setFormData({
        code: formule.code || '',
        libelle: formule.libelle || '',
        description: formule.description || '',
        prix: formule.prix || '',
        nombreProduit: formule.nombreProduit || 0,
        statut: formule.statut !== undefined ? formule.statut : true
      });
    } else {
      setFormData({
        code: '',
        libelle: '',
        description: '',
        prix: '',
        nombreProduit: 0,
        statut: true
      });
    }
    setError('');
  }, [formule, open]);

  const handleChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      // Validation côté client
      const validation = formuleAbonnementService.validateFormuleData(formData);
      if (!validation.isValid) {
        setError(validation.errors.join(', '));
        return;
      }

      if (formule) {
        // Mise à jour
        await formuleAbonnementService.updateFormule(formule.id, formData);
        onSuccess('Formule d\'abonnement mise à jour avec succès');
      } else {
        // Création
        await formuleAbonnementService.createFormule(formData);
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
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {formule ? 'Modifier la formule d\'abonnement' : 'Nouvelle formule d\'abonnement'}
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <TextField
            fullWidth
            label="Code *"
            value={formData.code}
            onChange={handleChange('code')}
            margin="normal"
            required
            helperText="Code unique de la formule (ex: PREMIUM, BASIC)"
            inputProps={{ maxLength: 20 }}
          />
          
          <TextField
            fullWidth
            label="Libellé *"
            value={formData.libelle}
            onChange={handleChange('libelle')}
            margin="normal"
            required
            helperText="Nom de la formule d'abonnement"
          />
          
          <TextField
            fullWidth
            label="Description"
            value={formData.description}
            onChange={handleChange('description')}
            margin="normal"
            multiline
            rows={3}
            helperText="Description détaillée de la formule"
          />
          
          <TextField
            fullWidth
            label="Prix (FCFA) *"
            type="number"
            value={formData.prix}
            onChange={handleChange('prix')}
            margin="normal"
            required
            inputProps={{ min: 0, step: 100 }}
            helperText="Prix de la formule en francs CFA"
          />
          
          <TextField
            fullWidth
            label="Nombre de produits autorisés *"
            type="number"
            value={formData.nombreProduit}
            onChange={handleChange('nombreProduit')}
            margin="normal"
            required
            inputProps={{ min: 0, step: 1 }}
            helperText="Nombre maximum de produits que l'utilisateur peut publier avec cette formule"
          />
          
          <FormControlLabel
            control={
              <Switch
                checked={formData.statut}
                onChange={handleChange('statut')}
                color="primary"
              />
            }
            label="Formule active"
            sx={{ mt: 2 }}
          />
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Annuler
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          disabled={loading}
        >
          {loading ? 'Sauvegarde...' : (formule ? 'Modifier' : 'Créer')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FormuleAbonnementModal;
