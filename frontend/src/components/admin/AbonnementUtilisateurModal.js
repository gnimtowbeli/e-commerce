import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Box,
  Typography,
  Chip,
  Autocomplete
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { fr } from 'date-fns/locale';
import abonnementUtilisateurService from '../../services/abonnementUtilisateurService';
import formuleAbonnementService from '../../services/formuleAbonnementService';
import { adminService } from '../../services/adminService';

const AbonnementUtilisateurModal = ({ 
  open, 
  onClose, 
  onSave, 
  abonnement = null,
  isEdit = false 
}) => {
  const [formData, setFormData] = useState({
    utilisateurId: '',
    formuleId: '',
    dateDebut: new Date(),
    dateFin: null,
    statut: 'actif'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);
  const [formules, setFormules] = useState([]);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    if (open) {
      loadUsers();
      loadFormules();
      
      if (isEdit && abonnement) {
        setFormData({
          utilisateurId: abonnement.utilisateurId || '',
          formuleId: abonnement.formuleId || '',
          dateDebut: abonnement.dateDebut ? new Date(abonnement.dateDebut) : new Date(),
          dateFin: abonnement.dateFin ? new Date(abonnement.dateFin) : null,
          statut: abonnement.statut || 'actif'
        });
      } else {
        setFormData({
          utilisateurId: '',
          formuleId: '',
          dateDebut: new Date(),
          dateFin: null,
          statut: 'actif'
        });
      }
      setError('');
      setValidationErrors({});
    }
  }, [open, isEdit, abonnement]);

  const loadUsers = async () => {
    try {
      const response = await adminService.getUsers({ 
        limit: 1000, 
        isBlocked: false // Ne charger que les utilisateurs non bloqués
      });
      if (response.users) {
        setUsers(response.users || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    }
  };

  const loadFormules = async () => {
    try {
      const response = await formuleAbonnementService.getFormules({ 
        statut: true // Ne charger que les formules actives
      });
      if (response.success) {
        setFormules(response.data || []);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des formules:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.utilisateurId) {
      errors.utilisateurId = 'L\'utilisateur est requis';
    }
    
    if (!formData.formuleId) {
      errors.formuleId = 'La formule est requise';
    }
    
    if (!formData.dateDebut) {
      errors.dateDebut = 'La date de début est requise';
    }
    
    if (formData.dateFin && formData.dateFin <= formData.dateDebut) {
      errors.dateFin = 'La date de fin doit être postérieure à la date de début';
    }
    
    if (!formData.statut) {
      errors.statut = 'Le statut est requis';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      const dataToSave = {
        ...formData,
        dateDebut: formData.dateDebut.toISOString(),
        dateFin: formData.dateFin ? formData.dateFin.toISOString() : null
      };

      let response;
      if (isEdit) {
        response = await abonnementUtilisateurService.updateAbonnement(abonnement.id, dataToSave);
      } else {
        response = await abonnementUtilisateurService.createAbonnement(dataToSave);
      }

      if (response.success) {
        onSave(response.data);
        onClose();
      } else {
        setError(response.message || 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      setError('Erreur lors de la sauvegarde de l\'abonnement');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      utilisateurId: '',
      formuleId: '',
      dateDebut: new Date(),
      dateFin: null,
      statut: 'actif'
    });
    setError('');
    setValidationErrors({});
    onClose();
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
      <Dialog 
        open={open} 
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2 }
        }}
      >
        <DialogTitle>
          <Typography variant="h6" component="div">
            {isEdit ? 'Modifier l\'abonnement' : 'Nouvel abonnement'}
          </Typography>
        </DialogTitle>
        
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            {/* Utilisateur */}
            <Autocomplete
              options={users}
              getOptionLabel={(option) => `${option.name} (${option.email})`}
              value={users.find(user => user.id === formData.utilisateurId) || null}
              onChange={(event, newValue) => {
                handleInputChange('utilisateurId', newValue ? newValue.id : '');
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Utilisateur"
                  error={!!validationErrors.utilisateurId}
                  helperText={validationErrors.utilisateurId}
                  placeholder="Rechercher un utilisateur actif..."
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">{option.name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      ({option.email})
                    </Typography>
                  </Box>
                </Box>
              )}
              noOptionsText="Aucun utilisateur actif trouvé"
              loadingText="Chargement des utilisateurs actifs..."
              isOptionEqualToValue={(option, value) => option.id === value?.id}
            />

            {/* Formule */}
            <Autocomplete
              options={formules}
              getOptionLabel={(option) => `${option.libelle} (${option.code}) - ${option.prix}€`}
              value={formules.find(formule => formule.id === formData.formuleId) || null}
              onChange={(event, newValue) => {
                handleInputChange('formuleId', newValue ? newValue.id : '');
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Formule d'abonnement"
                  error={!!validationErrors.formuleId}
                  helperText={validationErrors.formuleId}
                  placeholder="Rechercher une formule active..."
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">{option.libelle}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      ({option.code})
                    </Typography>
                    <Typography variant="caption" color="primary">
                      - {option.prix}€
                    </Typography>
                  </Box>
                </Box>
              )}
              noOptionsText="Aucune formule active trouvée"
              loadingText="Chargement des formules actives..."
              isOptionEqualToValue={(option, value) => option.id === value?.id}
            />

            {/* Date de début */}
            <DatePicker
              label="Date de début"
              value={formData.dateDebut}
              onChange={(date) => handleInputChange('dateDebut', date)}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!validationErrors.dateDebut,
                  helperText: validationErrors.dateDebut
                }
              }}
            />

            {/* Date de fin */}
            <DatePicker
              label="Date de fin (optionnelle)"
              value={formData.dateFin}
              onChange={(date) => handleInputChange('dateFin', date)}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!validationErrors.dateFin,
                  helperText: validationErrors.dateFin || 'Laissez vide pour un abonnement sans fin'
                }
              }}
            />

            {/* Statut */}
            <FormControl fullWidth error={!!validationErrors.statut}>
              <InputLabel>Statut</InputLabel>
              <Select
                value={formData.statut}
                onChange={(e) => handleInputChange('statut', e.target.value)}
                label="Statut"
              >
                <MenuItem value="actif">
                  <Chip label="Actif" color="success" size="small" />
                </MenuItem>
                <MenuItem value="expire">
                  <Chip label="Expiré" color="error" size="small" />
                </MenuItem>
                <MenuItem value="suspendu">
                  <Chip label="Suspendu" color="warning" size="small" />
                </MenuItem>
              </Select>
              {validationErrors.statut && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                  {validationErrors.statut}
                </Typography>
              )}
            </FormControl>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={handleClose}
            disabled={loading}
            color="inherit"
          >
            Annuler
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={loading}
            variant="contained"
            color="primary"
          >
            {loading ? 'Sauvegarde...' : (isEdit ? 'Modifier' : 'Créer')}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default AbonnementUtilisateurModal;
