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
  Autocomplete,
  Grid,
  Card,
  CardMedia,
  IconButton
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { adminService } from '../../services/adminService';

const ProductModal = ({ open, onClose, onSuccess, product = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    images: [],
    boutiqueId: ''
  });
  const [vendors, setVendors] = useState([]);
  const [boutiques, setBoutiques] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingBoutiques, setLoadingBoutiques] = useState(false);
  const [error, setError] = useState('');

  const categoryOptions = [
    'Mode', 'Accessoires', 'Chaussures', 'Bijoux', 'Cosmétiques',
    'Électronique', 'Maison', 'Sport', 'Livre', 'Alimentation'
  ];

  useEffect(() => {
    if (open) {
      loadVendors();
      if (product) {
        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: product.price || '',
          stock: product.stockQuantity || '',
          category: product.category || '',
          images: product.images || [],
          boutiqueId: product.boutiqueId || ''
        });
        
        // Charger les boutiques du vendeur si le produit a une boutique
        if (product.boutique?.user?.id) {
          setSelectedVendor(product.boutique.user.id);
          loadBoutiques(product.boutique.user.id);
        }
      } else {
        setFormData({
          name: '',
          description: '',
          price: '',
          stock: '',
          category: '',
          images: [],
          boutiqueId: ''
        });
        setSelectedVendor('');
        setBoutiques([]); // Réinitialiser les boutiques
      }
    }
  }, [product, open]);

  const loadVendors = async () => {
    try {
      const data = await adminService.getUsers({ role: 'VENDOR' });
      setVendors(data.users || []);
    } catch (err) {
      console.error('Erreur lors du chargement des vendeurs:', err);
      setVendors([]);
    }
  };

  const loadBoutiques = async (vendorId) => {
    if (!vendorId) {
      setBoutiques([]);
      return;
    }
    
    setLoadingBoutiques(true);
    try {
      const data = await adminService.getBoutiques({ vendorId });
      setBoutiques(data.boutiques || []);
    } catch (err) {
      console.error('Erreur lors du chargement des boutiques:', err);
      setBoutiques([]);
    } finally {
      setLoadingBoutiques(false);
    }
  };

  const handleVendorChange = (e) => {
    const vendorId = e.target.value;
    setSelectedVendor(vendorId);
    setFormData(prev => ({ ...prev, boutiqueId: '' }));
    loadBoutiques(vendorId);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setFormData(prev => ({
            ...prev,
            images: [...prev.images, event.target.result]
          }));
        };
        reader.readAsDataURL(file);
      }
    });
    
    // Reset the input
    e.target.value = '';
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const dataToSend = {
        ...formData,
        stock: formData.stock, // Garder le nom 'stock' pour l'envoi
        vendorId: selectedVendor // Ajouter le vendeur sélectionné
      };

      if (product) {
        await adminService.updateProduct(product.id, dataToSend);
        onSuccess('Produit modifié avec succès');
      } else {
        await adminService.createProduct(dataToSend);
        onSuccess('Produit créé avec succès');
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
        {product ? 'Modifier le produit' : 'Créer un produit'}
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
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  name="name"
                  label="Nom du produit"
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
                    name="price"
                    label="Prix"
                    type="number"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    fullWidth
                  />
                  <TextField
                    name="stock"
                    label="Stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                    fullWidth
                  />
                </Box>

                <Autocomplete
                  options={categoryOptions}
                  value={formData.category}
                  onChange={(event, newValue) => {
                    setFormData(prev => ({ ...prev, category: newValue }));
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Catégorie"
                      placeholder="Sélectionnez une catégorie"
                    />
                  )}
                />

                <FormControl fullWidth required>
                  <InputLabel>Vendeur</InputLabel>
                  <Select
                    name="vendorId"
                    value={selectedVendor}
                    onChange={handleVendorChange}
                    label="Vendeur"
                  >
                    {vendors.map((vendor) => (
                      <MenuItem key={vendor.id} value={vendor.id}>
                        {vendor.name} ({vendor.email || vendor.phone})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl fullWidth required>
                  <InputLabel>Boutique</InputLabel>
                  <Select
                    name="boutiqueId"
                    value={formData.boutiqueId}
                    onChange={handleChange}
                    label="Boutique"
                    disabled={!selectedVendor || loadingBoutiques}
                  >
                    {loadingBoutiques ? (
                      <MenuItem disabled>Chargement des boutiques...</MenuItem>
                    ) : boutiques.length === 0 && selectedVendor ? (
                      <MenuItem disabled>Aucune boutique trouvée pour ce vendeur</MenuItem>
                    ) : (
                      boutiques.map((boutique) => (
                        <MenuItem key={boutique.id} value={boutique.id}>
                          {boutique.name} - {boutique.address}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                  {!selectedVendor && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                      Veuillez d'abord sélectionner un vendeur
                    </Typography>
                  )}
                  {selectedVendor && !loadingBoutiques && boutiques.length === 0 && (
                    <Typography variant="caption" color="warning.main" sx={{ mt: 1 }}>
                      Ce vendeur n'a aucune boutique
                    </Typography>
                  )}
                </FormControl>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" gutterBottom>
                Images du produit
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="product-images"
                  multiple
                  type="file"
                  onChange={handleImageUpload}
                />
                <label htmlFor="product-images">
                  <Button
                    variant="outlined"
                    component="span"
                    startIcon={<Add />}
                    fullWidth
                  >
                    Ajouter des images
                  </Button>
                </label>
              </Box>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {formData.images.map((image, index) => (
                  <Card key={index} sx={{ width: 100, height: 100, position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="100"
                      image={image}
                      alt={`Produit ${index + 1}`}
                      sx={{ objectFit: 'cover' }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => removeImage(index)}
                      sx={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        bgcolor: 'error.main',
                        color: 'white',
                        '&:hover': { bgcolor: 'error.dark' }
                      }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Card>
                ))}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Annuler
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Sauvegarde...' : (product ? 'Modifier' : 'Créer')}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ProductModal;
