// Import des dépendances React et Material-UI
import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Tabs, Tab, Card, CardContent, Button, Stack,
  Grid, Avatar, Chip, IconButton, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, FormControl, InputLabel, Select, MenuItem,
  Switch, FormControlLabel, Alert, CircularProgress, Divider, Tooltip
} from '@mui/material';
import {
  Store, Add, Edit, PhotoCamera, Person, Business, Inventory,
  Dashboard, Settings, Visibility, VisibilityOff,
  Delete
} from '@mui/icons-material';

// Import des services et contextes
import { useAuth } from '../context/AuthContext';
import boutiqueService from '../services/boutiqueService';
import { productService } from '../services/productService';
import userService from '../services/userService';
import categorieService from '../services/categorieService';
import Notification from '../components/Notification';
import ConfirmationModal from '../components/admin/ConfirmationModal';

/**
 * Composant principal pour la page Vendeur
 * Gère l'interface de gestion des boutiques et produits pour les vendeurs
 */
const Vendeur = () => {
  // Contexte d'authentification
  const { user } = useAuth();
  
  // États pour la navigation et l'interface
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState({ message: '', type: 'success' });

  // États pour la gestion des boutiques
  const [boutique, setBoutique] = useState(null); // Boutique principale
  const [boutiques, setBoutiques] = useState([]); // Liste de toutes les boutiques
  const [boutiqueCount, setBoutiqueCount] = useState(0); // Nombre de boutiques
  const [selectedBoutique, setSelectedBoutique] = useState(null); // Boutique sélectionnée
  const [selectedBoutiqueProducts, setSelectedBoutiqueProducts] = useState([]); // Produits de la boutique sélectionnée
  
  // États pour les modales de boutique
  const [boutiqueModalOpen, setBoutiqueModalOpen] = useState(false); // Modale de modification
  const [newBoutiqueModalOpen, setNewBoutiqueModalOpen] = useState(false); // Modale de création
  const [isCreatingNewBoutique, setIsCreatingNewBoutique] = useState(false); // Flag de création

  // Données du formulaire de boutique
  const [boutiqueFormData, setBoutiqueFormData] = useState({
    name: '',
    description: '',
    address: '',
    quartier: '',
    phone: '',
    whatsapp: '',
    email: '',
    openingHours: '',
    specialties: [],
    logo: '',
    isActive: true
  });

  // États pour la gestion des produits
  const [products, setProducts] = useState([]); // Liste des produits
  const [productModalOpen, setProductModalOpen] = useState(false); // Modale de produit
  const [selectedProduct, setSelectedProduct] = useState(null); // Produit sélectionné
  const [categories, setCategories] = useState([]); // Liste des catégories actives
  const [loadingCategories, setLoadingCategories] = useState(false); // État de chargement des catégories
  
  // Données du formulaire de produit
  const [productFormData, setProductFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    categorieId: '',
    images: [],
    boutiqueId: '',
    isActive: true
  });

  // États pour la gestion du profil
  const [profileModalOpen, setProfileModalOpen] = useState(false); // Modale de profil
  const [profileFormData, setProfileFormData] = useState({
    name: '',
    email: '',
    phone: '',
    profilePhoto: ''
  });


  // États pour le modal de confirmation unifié
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationData, setConfirmationData] = useState({
    title: '',
    message: '',
    onConfirm: null,
    loading: false
  });
  

  // Fonction pour ouvrir le modal de confirmation unifié
  const openConfirmationModal = (title, message, onConfirm) => {
    setConfirmationData({
      title,
      message,
      onConfirm,
      loading: false
    });
    setConfirmationModalOpen(true);
  };

  // Fonction pour fermer le modal de confirmation
  const closeConfirmationModal = () => {
    setConfirmationModalOpen(false);
    setConfirmationData({
      title: '',
      message: '',
      onConfirm: null,
      loading: false
    });
  };

  // Fonction pour confirmer l'action
  const handleConfirmAction = async () => {
    if (confirmationData.onConfirm) {
      setConfirmationData(prev => ({ ...prev, loading: true }));
      try {
        await confirmationData.onConfirm();
        closeConfirmationModal();
      } catch (error) {
        setConfirmationData(prev => ({ ...prev, loading: false }));
        // L'erreur sera gérée par la fonction appelante
      }
    }
  };



  /**
   * Compte le nombre de boutiques d'un vendeur
   * @returns {Promise<number>} Nombre de boutiques
   */
  const countBoutiqueByVendorId = async () => {
    const response = await boutiqueService.countBoutiqueByVendorId(user.id);
    return response.boutiqueCount;
  }

  // Effet pour charger les données au montage du composant
   useEffect(() => {
    if (user?.role === 'VENDOR' || user?.role === 'ADMIN') {
      loadVendeurData();
    }
  }, [user]);

  /**
   * Charge toutes les données nécessaires pour le vendeur
   * - Compte les boutiques
   * - Charge la liste des boutiques
   * - Charge les produits de la première boutique
   * - Initialise les données du profil
   */
  const loadVendeurData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Charger toutes les boutiques du vendeur
      const vendorBoutiquesData = await boutiqueService.getBoutiquesByVendorId(user.id);
      setBoutiques(vendorBoutiquesData.boutiques || []);
      
      // Mettre à jour le compteur de boutiques
      setBoutiqueCount(vendorBoutiquesData.boutiques?.length || 0);

      // Charger la première boutique comme boutique principale (pour compatibilité)
      const userBoutique = vendorBoutiquesData.boutiques?.[0];
      
      if (userBoutique) {
        setBoutique(userBoutique);
        
        // Charger les produits de la boutique principale
        console.log('Chargement des produits pour la boutique:', userBoutique.id);
        const productsData = await boutiqueService.getBoutiqueProducts(userBoutique.id);
        console.log('Produits récupérés:', productsData);
        setProducts(productsData.products || []);
      }

      // Charger les données du profil
      setProfileFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        profilePhoto: user.profilePhoto || ''
      });

    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
      setError('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }

  };


  // Fonction pour charger les catégories actives
  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const categoriesData = await categorieService.getCategories();
      console.log('Categories loaded:', categoriesData);
      setCategories(categoriesData);
    } catch (err) {
      console.error('Erreur lors du chargement des catégories:', err);
      showNotification('Erreur lors du chargement des catégories', 'error');
    } finally {
      setLoadingCategories(false);
    }
  };

  // Effet pour charger les données au montage du composant
  /*useEffect(() => {
    if (user?.role === 'VENDOR' || user?.role === 'ADMIN') {
      loadVendeurData();
      loadCategories();
    }
  }, [user, loadVendeurData]);*/

  /**
   * Gère le changement d'onglet
   * @param {Event} event - Événement de changement
   * @param {number} newValue - Nouvel index d'onglet
   */
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  /**
   * Affiche une notification à l'utilisateur
   * @param {string} message - Message à afficher
   * @param {string} type - Type de notification ('success', 'error', 'warning')
   */
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  // Boutique Management
  const handleBoutiqueEdit = (boutiqueToEdit = null) => {
    const targetBoutique = boutiqueToEdit || boutique;
    if (targetBoutique) {
      setBoutiqueFormData({
        name: targetBoutique.name || '',
        description: targetBoutique.description || '',
        address: targetBoutique.address || '',
        quartier: targetBoutique.quartier || '',
        phone: targetBoutique.phone || '',
        whatsapp: targetBoutique.whatsapp || '',
        email: targetBoutique.email || '',
        openingHours: targetBoutique.openingHours || '',
        specialties: targetBoutique.specialties || [],
        logo: targetBoutique.logo || '',
        isActive: user?.role === 'ADMIN' ? (targetBoutique.isActive || false) : false // Les vendeurs ne peuvent pas modifier isActive
      });
      setBoutique(targetBoutique);
    } 
    setIsCreatingNewBoutique(false);
    setBoutiqueModalOpen(true);
  };

   // Boutique Management
   const handleNewBoutique = () => {
     // Réinitialiser le formulaire pour une nouvelle boutique
     setBoutiqueFormData({
       name: '',
       description: '',
       address: '',
       quartier: '',
       phone: '',
       whatsapp: '',
       email: '',
       openingHours: '',
       specialties: [],
       logo: '',
       isActive: false // Les vendeurs créent des boutiques inactives par défaut
     });
     setIsCreatingNewBoutique(true);
     setNewBoutiqueModalOpen(true);
   };

   // Sélectionner une boutique et charger ses produits
   const handleBoutiqueSelect = async (boutiqueToSelect) => {
     try {
       setSelectedBoutique(boutiqueToSelect);
       setBoutique(boutiqueToSelect);
       
       // Charger les produits de la boutique sélectionnée
       const productsData = await boutiqueService.getBoutiqueProducts(boutiqueToSelect.id);
       setSelectedBoutiqueProducts(productsData.products || []);
       setProducts(productsData.products || []);
       
       // Changer vers l'onglet des produits
       setTabValue(2);
       
       showNotification(`Produits de "${boutiqueToSelect.name}" chargés`, "success");
     } catch (err) {
       console.error('Erreur lors du chargement des produits:', err);
       showNotification('Erreur lors du chargement des produits', 'error');
     }
   };

  const handleBoutiqueDelete = async (boutiqueToDelete = null) => {
    const targetBoutique = boutiqueToDelete || boutique;
    
    try {
      if (!targetBoutique || !targetBoutique.id) {
        showNotification("Aucune boutique à supprimer", "warning");
        return;
      }

      const deleted = await boutiqueService.deleteBoutique(targetBoutique.id);
      setBoutiques(prev => prev.filter(b => b.id !== targetBoutique.id));
      
      // Si on supprime la boutique principale ou sélectionnée, mettre à jour
      if (boutique && boutique.id === targetBoutique.id) {
        setBoutique(null);
      }
      if (selectedBoutique && selectedBoutique.id === targetBoutique.id) {
        setSelectedBoutique(null);
        setSelectedBoutiqueProducts([]);
        setProducts([]);
      }
      
      setBoutiqueCount(prev => Math.max(0, prev - 1));
      showNotification(`La boutique "${targetBoutique.name}" a été supprimée`, "success");
    } catch (err) {
      console.error("Erreur lors de la suppression :", err);
      showNotification(`Erreur lors de la suppression de "${targetBoutique?.name}"`, "error");
    }
  };



    const handleBoutiqueSave = async () => {
    console.log("entrer service update or save boutique @@@@@@@@@@@@@nnnnnnnnn");
    console.log("User role:", user?.role);
    console.log("isActive value:", boutiqueFormData.isActive);
 
    try {
      console.log(" tryyyyyyyyyyyyyy")
      if (!isCreatingNewBoutique && boutique) {
        // Mise à jour de la boutique existante
        const updatedBoutique = await boutiqueService.updateBoutique(boutique.id, boutiqueFormData);
        setBoutique(updatedBoutique);
        setBoutiques(prev => prev.map(b => b.id === boutique.id ? updatedBoutique : b));
        showNotification('Boutique mise à jour avec succès');
      } else {
        // Création d'une nouvelle boutique
        console.log(" Création de boutique !!!!!!!!!! :", boutiqueFormData)
        const newBoutique = await boutiqueService.createBoutique(user.id, boutiqueFormData);
        setBoutique(newBoutique);
        setBoutiques(prev => [newBoutique, ...prev]);
        setBoutiqueCount(prev => prev + 1);
        showNotification('Boutique créée avec succès');
      }
      setBoutiqueModalOpen(false);
      setNewBoutiqueModalOpen(false);
      setIsCreatingNewBoutique(false);
    } catch (err) {
      if (err.response) {
        const backendData = err.response.data;

        //  erreurs de validation renvoyées par express-validator
        if (backendData.errors && Array.isArray(backendData.errors)) {
          backendData.errors.forEach(e => {
            showNotification(`${e.path} : ${e.msg}`, 'error');
          });
        }//   message global d'erreur simple 
        else if (backendData.message) {
          showNotification(backendData.message, 'error');
        } else {

          showNotification('Erreur lors de la sauvegarde de la boutique', 'error');
        }
      }
    }
  };

  // Product Management
  /**
   * Initialise l'ajout d'un nouveau produit
   * Réinitialise le formulaire et ouvre la modale
   * Les vendeurs créent des produits inactifs par défaut
   */
  const handleProductAdd = () => {
    // Vérifier s'il y a des boutiques actives
    const activeBoutiques = boutiques.filter(b => b.isActive);
    if (activeBoutiques.length === 0) {
      showNotification('Aucune boutique active trouvée. Veuillez d\'abord activer une boutique.', 'error');
      return;
    }

    setSelectedProduct(null);
    setProductFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      categorieId: '',
      images: [],
      boutiqueId: activeBoutiques[0]?.id || '', // Sélectionner la première boutique active
      isActive: user?.role === 'ADMIN' ? true : false // Seuls les admins peuvent créer des produits actifs
    });
    loadCategories(); // Recharger les catégories
    setProductModalOpen(true);
  };

  const handleProductEdit = (product) => {
    setSelectedProduct(product);
    setProductFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      stock: product.stockQuantity || '',
      categorieId: product.categorieId || '',
      images: product.images || [],
      boutiqueId: product.boutiqueId || '',
      isActive: user?.role === 'ADMIN' ? (product.isActive !== false) : false // Les vendeurs ne peuvent pas modifier isActive
    });
    loadCategories(); // Recharger les catégories
    setProductModalOpen(true);
  };

  /**
   * Sauvegarde un produit (création ou mise à jour)
   * Vérifie qu'une boutique existe avant de créer/modifier un produit
   */
  const handleProductSave = async () => {
    try {
      console.log("handleProductSave handleProductSave handleProductSave");
      if (!boutique) {
        showNotification('Vous devez d\'abord créer une boutique', 'error');
        return;
      }

      // Déterminer la valeur d'isActive selon le rôle
      // Vendeurs : isActive = false (forcé)
      // Admins : isActive = valeur du formulaire (contrôle libre)
      const isActiveValue = user?.role === 'ADMIN' ? productFormData.isActive : false;

      if (selectedProduct) {
        // Mise à jour du produit
        const updatedProduct = await productService.updateProduct(selectedProduct.id, {
          ...productFormData,
          boutiqueId: boutique.id,
          categorieId: productFormData.categorieId,
          stockQuantity: productFormData.stock,
          isActive: isActiveValue
        });
        setProducts(products.map(p => p.id === selectedProduct.id ? updatedProduct : p));
        showNotification('Produit mis à jour avec succès');
      } else {
        // Création d'un nouveau produit
        console.log(" Création de produit !!!!!!!!!! :", productFormData)
        const newProduct = await productService.createProduct({
          ...productFormData,
          boutiqueId: boutique.id,
          categorieId: productFormData.categorieId,
          stockQuantity: productFormData.stock,
          isActive: isActiveValue
        });
        //const newProduct = await productService.createProduct(productFormData);
        setProducts([...products, newProduct]);
        showNotification('Produit créé avec succès');
      }
      setProductModalOpen(false);
    } catch (err) {
      console.error('Erreur lors de la sauvegarde du produit:', err);
      showNotification('Erreur lors de la sauvegarde', 'error');
    }
  };

  const handleProductDelete = async (productId) => {
    try {
      await productService.deleteProduct(productId);
      setProducts(products.filter(p => p.id !== productId));
      showNotification('Produit supprimé avec succès');
    } catch (err) {
      console.error('Erreur lors de la suppression:', err);
      showNotification('Erreur lors de la suppression', 'error');
    }
  };

  // Profile Management
  const handleProfileEdit = () => {
    setProfileModalOpen(true);
  };

  const handleProfileSave = async () => {
    try {
      // Mise à jour du profil utilisateur
      const updatedUser = await userService.updateProfile(profileFormData);
      showNotification('Profil mis à jour avec succès');
      setProfileModalOpen(false);
    } catch (err) {
      console.error('Erreur lors de la mise à jour du profil:', err);
      showNotification('Erreur lors de la mise à jour', 'error');
    }
  };

  // Image upload handlers
  const handleImageUpload = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showNotification('L\'image doit faire moins de 2MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;

      if (type === 'boutique') {
        setBoutiqueFormData(prev => ({ ...prev, logo: dataUrl }));
      } else if (type === 'product') {
        setProductFormData(prev => ({
          ...prev,
          images: [...prev.images, dataUrl]
        }));
      } else if (type === 'profile') {
        setProfileFormData(prev => ({ ...prev, profilePhoto: dataUrl }));
      }
    };
    reader.readAsDataURL(file);
  };

  if (user?.role !== 'VENDOR' && user?.role !== 'ADMIN') {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="error">
          Accès refusé. Cette page est réservée aux vendeurs.
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Notification
        message={notification.message}
        type={notification.type}
        onClose={() => setNotification({ message: '', type: 'success' })}
      />

      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
          Tableau de bord Vendeur
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Gérez votre boutique et vos produits
        </Typography>
      </Box>

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}
            sx={{
              maxWidth: '100vw',
              '& .MuiTab-root': {
                minWidth: 'auto',
                px: 2,
                fontSize: { xs: '0.75rem', sm: '0.875rem' },
                textTransform: 'none',
                fontWeight: 500
              }
            }}
          >
            {/* icon={<Dashboard />}icon={<Store />}icon={<Inventory />}icon={<Person />}  */}
            <Tab label="Tableau de bord" />
            <Tab label={boutiqueCount === 1 ? 'Ma Boutique' : `Mes Boutiques (${boutiqueCount})`} />
            <Tab label="Mes Produits" />
            <Tab label="Mon Profil" />
          </Tabs>
        </Box>

        <CardContent>
          {/* Tableau de bord */}
          {tabValue === 0 && (
            <Box>
              <Typography variant="h5" gutterBottom>
                Vue d'ensemble
              </Typography>

              <Grid container spacing={3} sx={{ mt: 2 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ 
                    p: 3, 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)'
                  }}>
                    <Store sx={{ fontSize: 48, mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                      {boutiqueCount}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      Boutique{boutiqueCount > 1 ? 's' : ''}
                    </Typography>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ 
                    p: 3, 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #7b1fa2 0%, #ba68c8 100%)',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(123, 31, 162, 0.3)'
                  }}>
                    <Inventory sx={{ fontSize: 48, mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                      {products.length}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      Produit{products.length > 1 ? 's' : ''} total
                    </Typography>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ 
                    p: 3, 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #2e7d32 0%, #66bb6a 100%)',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(46, 125, 50, 0.3)'
                  }}>
                    <Visibility sx={{ fontSize: 48, mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                      {products.filter(p => p.isActive).length}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      Disponible{products.filter(p => p.isActive).length > 1 ? 's' : ''}
                    </Typography>
                  </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Card sx={{ 
                    p: 3, 
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, #f57c00 0%, #ffb74d 100%)',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(245, 124, 0, 0.3)'
                  }}>
                    <VisibilityOff sx={{ fontSize: 48, mb: 1 }} />
                    <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                      {products.filter(p => !p.isActive).length}
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      Indisponible{products.filter(p => !p.isActive).length > 1 ? 's' : ''}
                    </Typography>
                  </Card>
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Ma Boutique */}
          {tabValue === 1 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5">Ma Boutique</Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>

                  <Tooltip 
                    title={
                      boutiqueCount >= 1 
                        ? "Limite atteinte !!! Passer à une autre formule d'abonnement pour créer plus de boutiques."
                        : "Créer une nouvelle boutique"
                    }
                    
                  >
                    <span>
                      <Button
                        variant="outlined"
                        startIcon={<Add />}
                        onClick={handleNewBoutique}
                        disabled={boutiqueCount >= 1}
                      >
                        Créer une nouvelle boutique
                      </Button>
                    </span>
                  </Tooltip>

                
                </Box>
              </Box>




               {boutiques.length > 0 ? (
                <Grid container spacing={3}>
                  {boutiques.map((boutiqueItem) => (
                    <Grid item xs={12} md={6} key={boutiqueItem.id}>
                      <Card sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={4}>
                            <Box sx={{ textAlign: 'center' }}>
                              <Avatar
                                src={boutiqueItem.logo}
                                sx={{ width: 80, height: 80, mx: 'auto', mb: 2 }}
                              >
                                <Store sx={{ fontSize: 40 }} />
                              </Avatar>
                              <Typography variant="h6" gutterBottom>
                                {boutiqueItem.name}
                              </Typography>
                              <Chip
                                label={boutiqueItem.isActive ? 'Active' : 'Inactive'}
                                color={boutiqueItem.isActive ? 'success' : 'error'}
                                size="small"
                              />
                            </Box>
                          </Grid>
                          
                          <Grid item xs={12} sm={8}>
                            <Stack spacing={1}>
                              <Box>
                                <Typography variant="subtitle2" color="text.secondary">
                                  Description
                                </Typography>
                                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                                  {boutiqueItem.description || 'Aucune description'}
                                </Typography>
                              </Box>
                              
                              <Box>
                                <Typography variant="subtitle2" color="text.secondary">
                                  Adresse
                                </Typography>
                                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                                  {boutiqueItem.address}, {boutiqueItem.quartier}
                                </Typography>
                              </Box>
                              
                              <Box>
                                <Typography variant="subtitle2" color="text.secondary">
                                  Produits
                                </Typography>
                                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                                  {boutiqueItem.products?.length || 0} produit(s)
                                </Typography>
                              </Box>
                            </Stack>
                          </Grid>
                        </Grid>
                        
                        <Box sx={{ mt: 'auto', pt: 2 }}>
                          <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                            <Button
                              variant="contained"
                              size="small"
                              startIcon={<Inventory />}
                              onClick={() => handleBoutiqueSelect(boutiqueItem)}
                              fullWidth
                              sx={{ mb: 1 }}
                            >
                              Voir les produits
                            </Button>
                          </Stack>
                          <Stack direction="row" spacing={1}>
                            <Button
                              variant="outlined"
                              size="small"
                              startIcon={<Edit />}
                              onClick={() => handleBoutiqueEdit(boutiqueItem)}
                              fullWidth
                            >
                              Modifier
                            </Button>
                            <Button
                              variant="outlined"
                              size="small"
                              color="error"
                              startIcon={<Delete />}
                              onClick={() => {
                                openConfirmationModal(
                                  'Supprimer la boutique',
                                  `Êtes-vous sûr de vouloir supprimer la boutique "${boutiqueItem.name}" ? Cette action supprimera tous les produits de la boutique.`,
                                  async () => {
                                    try {
                                      await handleBoutiqueDelete(boutiqueItem);
                                    } catch (error) {
                                      throw error; // Re-throw pour que le modal reste ouvert en cas d'erreur
                                    }
                                  }
                                );
                              }}
                              fullWidth
                            >
                              Supprimer
                            </Button>
                          </Stack>
                        </Box>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Card sx={{ p: 4, textAlign: 'center' }}>
                  <Store sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Aucune boutique créée
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {boutiqueCount >= 2 
                      ? 'Vous avez atteint la limite de 2 boutiques par vendeur'
                      : 'Créez votre boutique pour commencer à vendre vos produits'
                    }
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleNewBoutique}
                    disabled={boutiqueCount >= 2}
                  >
                    Créer ma boutique
                  </Button>
                </Card>
              )}


            </Box>
          )}

          {/* Mes Produits */}
          {tabValue === 2 && (
            <Box>
              {/* Alerte si la boutique est inactive */}
              {boutique && !boutique.isActive && (
                <Alert severity="warning" sx={{ mb: 3 }}>
                  <Typography variant="body2">
                    <strong>Boutique inactive :</strong> Vous ne pouvez pas ajouter de nouveaux produits tant que votre boutique n'est pas activée. 
                    Veuillez d'abord activer votre boutique dans l'onglet "Ma Boutique".
                  </Typography>
                </Alert>
              )}
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                  <Typography variant="h5">Mes Produits</Typography>
                  {selectedBoutique && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Boutique: {selectedBoutique.name}
                      </Typography>
                      <Button
                        variant="text"
                        size="small"
                        onClick={() => setTabValue(1)}
                        sx={{ ml: 1 }}
                      >
                        Voir toutes les boutiques
                      </Button>
                    </Box>
                  )}
                </Box>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleProductAdd}
                  disabled={!boutique}
                >
                  Ajouter un produit
                </Button>
              </Box>

              {!boutique ? (
                <Alert severity="warning">
                  Vous devez d'abord créer une boutique pour ajouter des produits.
                </Alert>
              ) : products.length === 0 ? (
                <Card sx={{ p: 4, textAlign: 'center' }}>
                  <Inventory sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Aucun produit
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    Commencez par ajouter vos premiers produits
                  </Typography>
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={handleProductAdd}
                  disabled={boutique && !boutique.isActive}
                  title={boutique && !boutique.isActive ? 'Impossible d\'ajouter des produits à une boutique inactive' : ''}
                >
                  Ajouter un produit
                </Button>
                </Card>
              ) : (
                <Grid container spacing={3}>
                  {products.map((product) => (
                    <Grid item xs={12} sm={6} md={4} key={product.id}>
                      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ position: 'relative' }}>
                          <img
                            src={product.images?.[0] || '/img/no_media.jpg'}
                            alt={product.name}
                            style={{
                              width: '100%',
                              height: 200,
                              objectFit: 'cover'
                            }}
                          />
                          <Chip
                            label={product.isActive ? 'Disponible' : 'Indisponible'}
                            color={product.isActive ? 'success' : 'error'}
                            size="small"
                            sx={{ position: 'absolute', top: 8, right: 8 }}
                          />
                        </Box>

                        <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                          <Box sx={{ mb: 1 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                              Nom produit:
                            </Typography>
                            <Typography variant="h6" gutterBottom>
                              {product.name}
                            </Typography>
                          </Box>
                          <Box sx={{ mb: 2 }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', mb: 0.5 }}>
                              Description:
                            </Typography>
                            <Typography variant="body2" color="text.secondary" paragraph>
                              {product.description}
                            </Typography>
                          </Box>

                          <Box sx={{ mt: 'auto' }}>
                            <Box sx={{ mb: 2 }}>
                              <Typography variant="h6" color="primary.main" gutterBottom>
                                Prix: {product.price} FCFA
                              </Typography>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Stock disponible: {product.stockQuantity || 0} unité(s)
                              </Typography>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                Catégorie: {product.categorie?.libelle || 'Non définie'}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                <Typography variant="body2" color="text.secondary">
                                  Statut:
                                </Typography>
                                <Chip
                                  label={product.isActive ? 'Disponible' : 'Indisponible'}
                                  color={product.isActive ? 'success' : 'error'}
                                  size="small"
                                  variant="outlined"
                                />
                              </Box>
                            </Box>

                            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Edit />}
                                onClick={() => handleProductEdit(product)}
                                fullWidth
                              >
                                Modifier
                              </Button>
                              <Button
                                variant="outlined"
                                size="small"
                                color="error"
                                onClick={() => {
                                  openConfirmationModal(
                                    'Supprimer le produit',
                                    `Êtes-vous sûr de vouloir supprimer le produit "${product.name}" ? Cette action est irréversible.`,
                                    async () => {
                                      try {
                                        await handleProductDelete(product.id);
                                      } catch (error) {
                                        throw error; // Re-throw pour que le modal reste ouvert en cas d'erreur
                                      }
                                    }
                                  );
                                }}
                                fullWidth
                              >
                                Supprimer
                              </Button>
                            </Stack>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          )}

          {/* Mon Profil */}
          {tabValue === 3 && (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5">Mon Profil</Typography>
                <Button
                  variant="contained"
                  startIcon={<Edit />}
                  onClick={handleProfileEdit}
                >
                  Modifier mon profil
                </Button>
              </Box>

              <Card sx={{ p: 3 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ textAlign: 'center' }}>
                      <Avatar
                        src={user.profilePhoto}
                        sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
                      >
                        <Person sx={{ fontSize: 60 }} />
                      </Avatar>
                      <Typography variant="h6" gutterBottom>
                        {user.name}
                      </Typography>
                      <Chip label={user.role} color="primary" size="small" />
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={8}>
                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                          Nom
                        </Typography>
                        <Typography variant="body1">{user.name}</Typography>
                      </Box>

                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                          Email
                        </Typography>
                        <Typography variant="body1">{user.email || 'Non renseigné'}</Typography>
                      </Box>

                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                          Téléphone
                        </Typography>
                        <Typography variant="body1">{user.phone || 'Non renseigné'}</Typography>
                      </Box>

                      <Box>
                        <Typography variant="subtitle2" color="text.secondary">
                          Nom d'entreprise
                        </Typography>
                        <Typography variant="body1">{user.businessName || 'Non renseigné'}</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>
              </Card>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Modal Boutique */}
      <Dialog open={boutiqueModalOpen} onClose={() => setBoutiqueModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>

          {boutique ? 'Modifier ma boutique' : 'Créer ma boutique'}

        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom de la boutique"
                value={boutiqueFormData.name}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={boutiqueFormData.description}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Adresse"
                value={boutiqueFormData.address}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, address: e.target.value }))}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Quartier"
                value={boutiqueFormData.quartier}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, quartier: e.target.value }))}
                required
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Téléphone"
                value={boutiqueFormData.phone}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="WhatsApp"
                value={boutiqueFormData.whatsapp}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, whatsapp: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={boutiqueFormData.email}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, email: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Horaires d'ouverture"
                value={boutiqueFormData.openingHours}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, openingHours: e.target.value }))}
                placeholder="Ex: Lun-Ven: 9h-18h, Sam: 9h-13h"
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="boutique-logo-upload"
                  type="file"
                  onChange={(e) => handleImageUpload(e, 'boutique')}
                />
                <label htmlFor="boutique-logo-upload">
                  <Button variant="outlined" component="span" startIcon={<PhotoCamera />}>
                    {boutiqueFormData.logo ? 'Changer le logo' : 'Ajouter un logo'}
                  </Button>
                </label>
                {boutiqueFormData.logo && (
                  <Avatar src={boutiqueFormData.logo} sx={{ width: 60, height: 60 }} />
                )}
              </Box>
            </Grid>
            
            {/* Champ isActive masqué pour les vendeurs - seuls les admins peuvent le contrôler */}
            {user?.role === 'ADMIN' && (
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={boutiqueFormData.isActive}
                      onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    />
                  }
                  label="Boutique active"
                />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBoutiqueModalOpen(false)}>Annuler</Button>
          <Button onClick={handleBoutiqueSave} variant="contained" script='alert("alert")' >
            {boutique ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal Nouvelle Boutique */}
      <Dialog open={newBoutiqueModalOpen} onClose={() => setNewBoutiqueModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Créer une nouvelle boutique
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom de la boutique"
                value={boutiqueFormData.name}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={boutiqueFormData.description}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Adresse"
                value={boutiqueFormData.address}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, address: e.target.value }))}
                required
              />
            </Grid>
            
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Quartier"
                value={boutiqueFormData.quartier}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, quartier: e.target.value }))}
                required
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Téléphone"
                value={boutiqueFormData.phone}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="WhatsApp"
                value={boutiqueFormData.whatsapp}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, whatsapp: e.target.value }))}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={boutiqueFormData.email}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, email: e.target.value }))}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Horaires d'ouverture"
                value={boutiqueFormData.openingHours}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, openingHours: e.target.value }))}
                placeholder="Ex: Lun-Ven: 9h-18h, Sam: 9h-13h"
              />
            </Grid>
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="new-boutique-logo-upload"
                  type="file"
                  onChange={(e) => handleImageUpload(e, 'boutique')}
                />
                <label htmlFor="new-boutique-logo-upload">
                  <Button variant="outlined" component="span" startIcon={<PhotoCamera />}>
                    {boutiqueFormData.logo ? 'Changer le logo' : 'Ajouter un logo'}
                  </Button>
                </label>
                {boutiqueFormData.logo && (
                  <Avatar src={boutiqueFormData.logo} sx={{ width: 60, height: 60 }} />
                )}
              </Box>
            </Grid>
            
            {/* Champ isActive masqué pour les vendeurs - seuls les admins peuvent le contrôler */}
            {user?.role === 'ADMIN' && (
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={boutiqueFormData.isActive}
                      onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    />
                  }
                  label="Boutique active"
                />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewBoutiqueModalOpen(false)}>Annuler</Button>
          <Button onClick={handleBoutiqueSave} variant="contained">
            Créer la boutique
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal Produit */}
      <Dialog open={productModalOpen} onClose={() => setProductModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedProduct ? 'Modifier le produit' : 'Ajouter un produit'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom du produit"
                value={productFormData.name}
                onChange={(e) => setProductFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Boutique</InputLabel>
                <Select
                  value={productFormData.boutiqueId}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, boutiqueId: e.target.value }))}
                  label="Boutique"
                >
                  {boutiques.filter(b => b.isActive).map((boutique) => (
                    <MenuItem key={boutique.id} value={boutique.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar src={boutique.logo} sx={{ width: 24, height: 24 }}>
                          <Store sx={{ fontSize: 16 }} />
                        </Avatar>
                        <Box>
                          <Typography variant="body2">{boutique.name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {boutique.quartier}
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={productFormData.description}
                onChange={(e) => setProductFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Prix (FCFA)"
                type="number"
                value={productFormData.price}
                onChange={(e) => setProductFormData(prev => ({ ...prev, price: e.target.value }))}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Stock"
                type="number"
                value={productFormData.stock}
                onChange={(e) => setProductFormData(prev => ({ ...prev, stock: e.target.value }))}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Catégorie</InputLabel>
                <Select
                  value={productFormData.categorieId}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, categorieId: e.target.value }))}
                  label="Catégorie"
                  disabled={loadingCategories}
                >
                  {loadingCategories ? (
                    <MenuItem disabled>
                      <CircularProgress size={20} sx={{ mr: 1 }} />
                      Chargement des catégories...
                    </MenuItem>
                  ) : categories.length === 0 ? (
                    <MenuItem disabled>
                      Aucune catégorie disponible
                    </MenuItem>
                  ) : (
                    categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.libelle}
                      </MenuItem>
                    ))
                  )}
                </Select>


              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <input
                  accept="image/*"
                  style={{ display: 'none' }}
                  id="product-image-upload"
                  type="file"
                  onChange={(e) => handleImageUpload(e, 'product')}
                />
                <label htmlFor="product-image-upload">
                  <Button variant="outlined" component="span" startIcon={<PhotoCamera />}>
                    Ajouter une image
                  </Button>
                </label>

                {productFormData.images.map((image, index) => (
                  <Avatar key={index} src={image} sx={{ width: 60, height: 60 }} />
                ))}
              </Box>
            </Grid>

            {/* Champ isActive masqué pour les vendeurs - seuls les admins peuvent le contrôler */}
            {user?.role === 'ADMIN' && (
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={productFormData.isActive}
                      onChange={(e) => setProductFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    />
                  }
                  label="Produit disponible"
                />
              </Grid>
            )}
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProductModalOpen(false)}>Annuler</Button>
          <Button onClick={handleProductSave} variant="contained">
            {selectedProduct ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal Profil */}
      <Dialog open={profileModalOpen} onClose={() => setProfileModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Modifier mon profil</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar src={profileFormData.profilePhoto} sx={{ width: 80, height: 80 }} />
                <Box>
                  <input
                    accept="image/*"
                    style={{ display: 'none' }}
                    id="profile-photo-upload"
                    type="file"
                    onChange={(e) => handleImageUpload(e, 'profile')}
                  />
                  <label htmlFor="profile-photo-upload">
                    <Button variant="outlined" component="span" startIcon={<PhotoCamera />}>
                      Changer la photo
                    </Button>
                  </label>
                </Box>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom complet"
                value={profileFormData.name}
                onChange={(e) => setProfileFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={profileFormData.email}
                onChange={(e) => setProfileFormData(prev => ({ ...prev, email: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Téléphone"
                value={profileFormData.phone}
                onChange={(e) => setProfileFormData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProfileModalOpen(false)}>Annuler</Button>
          <Button onClick={handleProfileSave} variant="contained">
            Mettre à jour
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modal de confirmation unifié */}
      <ConfirmationModal
        open={confirmationModalOpen}
        onClose={closeConfirmationModal}
        onConfirm={handleConfirmAction}
        title={confirmationData.title}
        message={confirmationData.message}
        confirmText="Supprimer"
        cancelText="Annuler"
        severity="error"
        loading={confirmationData.loading}
      />
    </Container>
  );
};

export default Vendeur;
