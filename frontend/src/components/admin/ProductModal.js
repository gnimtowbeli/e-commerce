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
import categorieService from '../../services/categorieService';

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
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingBoutiques, setLoadingBoutiques] = useState(false);
  const [error, setError] = useState('');
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Fonction pour charger les catégories actives
  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const categoriesData = await categorieService.getCategories();
      console.log('Categories loaded in ProductModal:', categoriesData);
      setCategories(categoriesData);
    } catch (err) {
      console.error('Erreur lors du chargement des catégories:', err);
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    if (open) {
      loadVendors();
      loadCategories();
      if (product) {
        console.log('Product data:', product);
        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: product.price || '',
          stock: product.stockQuantity || '',
          category: product.category || '',
          images: product.images || [],
          boutiqueId: product.boutiqueId || ''
        });
        setImagePreviews(product.images || []);
        
        // Charger les boutiques du vendeur si le produit a une boutique
        if (product.boutique?.user?.id) {
          console.log('Setting vendor:', product.boutique.user.id);
          setSelectedVendor(product.boutique.user.id);
          // Charger les boutiques de manière asynchrone
          setTimeout(() => {
            loadBoutiques(product.boutique.user.id);
          }, 100);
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
        setImagePreviews([]);
        setImageFiles([]);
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

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    
    // Vérifier le nombre d'images (max 3)
    if (imageFiles.length + files.length > 3) {
      setError('Maximum 3 images autorisées');
      return;
    }

    // Vérifier les types de fichiers
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const invalidFiles = files.filter(file => !allowedTypes.includes(file.type));
    if (invalidFiles.length > 0) {
      setError('Seules les images (JPEG, JPG, PNG, GIF, WEBP) sont autorisées');
      return;
    }

    // Vérifier la taille (5MB max par fichier)
    const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setError('Les fichiers ne doivent pas dépasser 5MB');
      return;
    }

    setError('');
    setImageFiles(prev => [...prev, ...files]);

    // Créer des aperçus
    const newPreviews = [];
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        newPreviews.push(event.target.result);
        setImagePreviews(prev => [...prev, ...newPreviews]);
      };
      reader.readAsDataURL(file);
    });

    // Uploader les fichiers
    setUploadingImages(true);
    try {
      const response = await adminService.uploadProductImages(files);
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...response.imageUrls]
      }));
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'upload des images');
      // Retirer les fichiers ajoutés en cas d'erreur
      setImageFiles(prev => prev.slice(0, -files.length));
      setImagePreviews(prev => prev.slice(0, -files.length));
    } finally {
      setUploadingImages(false);
    }

    // Reset the input
    e.target.value = '';
  };

  const removeImage = async (index) => {
    // Supprimer l'image du serveur si elle a été uploadée
    const imageUrl = formData.images[index];
    if (imageUrl && imageUrl.includes('/imageProduit/')) {
      try {
        const filename = imageUrl.split('/').pop();
        await adminService.deleteProductImage(filename);
      } catch (err) {
        console.error('Erreur lors de la suppression de l\'image:', err);
      }
    }

    // Supprimer de tous les états
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Vérifier qu'il y a au moins 1 image
    if (formData.images.length === 0) {
      setError('Au moins 1 image est requise pour le produit');
      setLoading(false);
      return;
    }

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
                  options={categories.map(cat => cat.libelle)}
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
                {(imagePreviews.length > 0 ? imagePreviews : formData.images).map((image, index) => (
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

              <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                {formData.images.length}/3 images • Formats acceptés: JPEG, JPG, PNG, GIF, WEBP (max 5MB)
              </Typography>

              {uploadingImages && (
                <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                  Upload en cours...
                </Typography>
              )}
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
