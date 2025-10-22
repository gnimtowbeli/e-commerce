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
  Box,
  Alert,
  Typography,
  Chip,
  Autocomplete
} from '@mui/material';
import { adminService } from '../../services/adminService';

const BoutiqueModal = ({ open, onClose, onSuccess, boutique = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    quartier: '',
    phone: '',
    whatsapp: '',
    email: '',
    openingHours: '',
    specialties: [],
    vendorId: '',
    isActive: true
  });
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const specialtyOptions = [
    'Mode', 'Accessoires', 'Chaussures', 'Bijoux', 'Cosmétiques',
    'Électronique', 'Maison', 'Sport', 'Livre', 'Alimentation'
  ];

  useEffect(() => {
    if (open) {
      loadVendors();
      if (boutique) {
        setFormData({
          name: boutique.name || '',
          description: boutique.description || '',
          address: boutique.address || '',
          quartier: boutique.quartier || '',
          phone: boutique.phone || '',
          whatsapp: boutique.whatsapp || '',
          email: boutique.email || '',
          openingHours: boutique.openingHours || '',
          specialties: boutique.specialties || [],
          vendorId: boutique.vendorId || '',
          isActive: boutique.isActive !== false
        });
      } else {
        setFormData({
          name: '',
          description: '',
          address: '',
          quartier: '',
          phone: '',
          whatsapp: '',
          email: '',
          openingHours: '',
          specialties: [],
          vendorId: '',
          isActive: true
        });
      }
    }
  }, [boutique, open]);

  const loadVendors = async () => {
    try {
      const data = await adminService.getUsers({ role: 'VENDOR' });
      setVendors(data.users);
    } catch (err) {
      console.error('Erreur lors du chargement des vendeurs:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSpecialtiesChange = (event, newValue) => {
    setFormData(prev => ({
      ...prev,
      specialties: newValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (boutique) {
        await adminService.updateBoutique(boutique.id, formData);
        onSuccess('Boutique modifiée avec succès');
      } else {
        await adminService.createBoutique(formData);
        onSuccess('Boutique créée avec succès');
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
        {boutique ? 'Modifier la boutique' : 'Créer une boutique'}
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl fullWidth required>
              <InputLabel>Propriétaire</InputLabel>
              <Select
                name="vendorId"
                value={formData.vendorId}
                onChange={handleChange}
                label="Propriétaire"
              >
                {vendors.map((vendor) => (
                  <MenuItem key={vendor.id} value={vendor.id}>
                    {vendor.name} ({vendor.email || vendor.phone})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              name="name"
              label="Nom de la boutique"
              value={formData.name}
              onChange={handleChange}
              required
              fullWidth
            />

            <TextField
              name="description"
              label="Description"
              value={formData.description}
              onChange={handleChange}
              multiline
              rows={3}
              fullWidth
            />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                name="address"
                label="Adresse"
                value={formData.address}
                onChange={handleChange}
                required
                fullWidth
              />
              <TextField
                name="quartier"
                label="Quartier"
                value={formData.quartier}
                onChange={handleChange}
                required
                fullWidth
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                name="phone"
                label="Téléphone"
                value={formData.phone}
                onChange={handleChange}
                fullWidth
              />
              <TextField
                name="whatsapp"
                label="WhatsApp"
                value={formData.whatsapp}
                onChange={handleChange}
                fullWidth
              />
            </Box>

            <TextField
              name="email"
              label="Email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              fullWidth
            />

            <TextField
              name="openingHours"
              label="Heures d'ouverture"
              value={formData.openingHours}
              onChange={handleChange}
              placeholder="Ex: Lundi - Vendredi: 9h - 18h"
              fullWidth
            />

            <Autocomplete
              multiple
              options={specialtyOptions}
              value={formData.specialties}
              onChange={handleSpecialtiesChange}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    variant="outlined"
                    label={option}
                    {...getTagProps({ index })}
                    key={option}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Spécialités"
                  placeholder="Sélectionnez les spécialités"
                />
              )}
            />
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Sauvegarde...' : (boutique ? 'Modifier' : 'Créer')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default BoutiqueModal;
