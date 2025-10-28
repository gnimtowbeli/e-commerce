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
  Switch,
  FormControlLabel,
  Grid,
  Card,
  CardMedia,
  IconButton,
  CircularProgress
} from '@mui/material';
import { Delete, Add } from '@mui/icons-material';
import { adminService } from '../../services/adminService';

const AdModal = ({ open, onClose, onSuccess, ad = null }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    targetUrl: '',
    startDate: '',
    endDate: '',
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (open) {
      if (ad) {
        setFormData({
          title: ad.title || '',
          description: ad.description || '',
          imageUrl: ad.imageUrl || '',
          targetUrl: ad.targetUrl || '',
          startDate: ad.startDate ? new Date(ad.startDate).toISOString().split('T')[0] : '',
          endDate: ad.endDate ? new Date(ad.endDate).toISOString().split('T')[0] : '',
          isActive: ad.isActive !== false
        });
        setImagePreview(ad.imageUrl || '');
      } else {
        setFormData({
          title: '',
          description: '',
          imageUrl: '',
          targetUrl: '',
          startDate: new Date().toISOString().split('T')[0],
          endDate: '',
          isActive: true
        });
        setImagePreview('');
        setImageFile(null);
      }
      setError('');
    }
  }, [ad, open]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Vérifier le type de fichier
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError('Seules les images (JPEG, JPG, PNG, GIF, WEBP) sont autorisées');
      return;
    }

    // Vérifier la taille (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setError('Le fichier ne doit pas dépasser 5MB');
      return;
    }

    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file)); // Aperçu immédiat

    // Uploader le fichier
    setUploadingImage(true);
    try {
      const response = await adminService.uploadAdImage(file);
      setFormData(prev => ({ ...prev, imageUrl: response.imageUrl }));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'upload de l\'image');
      setImageFile(null);
      setImagePreview('');
    } finally {
      setUploadingImage(false);
    }

    // Reset the input
    event.target.value = '';
  };

  const removeImage = async () => {
    // Supprimer l'image du serveur si elle a été uploadée
    if (formData.imageUrl && formData.imageUrl.includes('/imgAnnonce/')) {
      try {
        const filename = formData.imageUrl.split('/').pop();
        await adminService.deleteAdImage(filename);
      } catch (err) {
        console.error('Erreur lors de la suppression de l\'image:', err);
      }
    }

    setFormData(prev => ({ ...prev, imageUrl: '' }));
    setImageFile(null);
    setImagePreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validation
      if (!formData.title.trim()) {
        setError('Le titre est requis');
        setLoading(false);
        return;
      }

      if (!formData.imageUrl.trim()) {
        setError('Une image est requise');
        setLoading(false);
        return;
      }

      if (ad) {
        await adminService.updateAd(ad.id, formData);
        onSuccess('Annonce modifiée avec succès');
      } else {
        await adminService.createAd(formData);
        onSuccess('Annonce créée avec succès');
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        {ad ? 'Modifier l\'annonce' : 'Créer une annonce'}
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} md={12}>
              <TextField
                name="title"
                label="Titre *"
                value={formData.title}
                onChange={handleChange}
                fullWidth
                required
                margin="normal"
              />

              <TextField
                name="description"
                label="Description"
                value={formData.description}
                onChange={handleChange}
                fullWidth
                multiline
                rows={3}
                margin="normal"
              />

              <Box sx={{ mt: 2, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6">Image de l'annonce *</Typography>
                  {(imagePreview || formData.imageUrl) && (
                    <Button 
                      onClick={removeImage} 
                      disabled={uploadingImage}
                      color="error"
                      size="small"
                    >
                      Supprimer
                    </Button>
                  )}
                </Box>
                
                {(imagePreview || formData.imageUrl) && (
                  <Box sx={{ mb: 2, textAlign: 'center' }}>
                    <img 
                      src={imagePreview || formData.imageUrl} 
                      alt="Aperçu de l'image" 
                      style={{
                        maxWidth: '100%',
                        maxHeight: '300px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid #ddd'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </Box>
                )}
                
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={uploadingImage}
                  style={{ display: 'none' }}
                />
                <label htmlFor="image-upload">
                  <Button
                    component="span"
                    variant="outlined"
                    disabled={uploadingImage}
                    startIcon={uploadingImage ? <CircularProgress size={20} /> : <Add />}
                    fullWidth
                  >
                    {uploadingImage ? 'Upload en cours...' : imagePreview ? 'Changer l\'image' : 'Sélectionner une image'}
                  </Button>
                </label>
                
                <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                  Formats acceptés: JPEG, JPG, PNG, GIF, WEBP (max 5MB)
                </Typography>
              </Box>

              <TextField
                name="targetUrl"
                label="URL de destination"
                value={formData.targetUrl}
                onChange={handleChange}
                fullWidth
                margin="normal"
                placeholder="https://example.com"
              />

              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={6}>
                  <TextField
                    name="startDate"
                    label="Date de début"
                    type="date"
                    value={formData.startDate}
                    onChange={handleChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    name="endDate"
                    label="Date de fin"
                    type="date"
                    value={formData.endDate}
                    onChange={handleChange}
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>

              <FormControlLabel
                control={
                  <Switch
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                  />
                }
                label="Annonce active"
                sx={{ mt: 2 }}
              />
            </Grid>
{/* 
            <Grid item xs={12} md={4}>
              <Typography variant="h6" gutterBottom>
                Aperçu de l'image
              </Typography>
              
              {(imagePreview || formData.imageUrl) ? (
                <Card sx={{ maxWidth: 300 }}>
                  <CardMedia
                    component="img"
                    height="200"
                    image={imagePreview || formData.imageUrl}
                    alt="Aperçu de l'annonce"
                    sx={{ objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </Card>
              ) : (
                <Box
                  sx={{
                    width: 300,
                    height: 200,
                    border: '2px dashed #ccc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'text.secondary'
                  }}
                >
                  Aucune image
                </Box>
              )}

              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                Formats acceptés: JPEG, JPG, PNG, GIF, WEBP (max 5MB)
              </Typography>

              {uploadingImage && (
                <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                  Upload en cours...
                </Typography>
              )}
            </Grid> */}
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {loading ? 'Sauvegarde...' : (ad ? 'Modifier' : 'Créer')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AdModal;
