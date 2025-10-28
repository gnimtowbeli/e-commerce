import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Tabs,
  Tab,
  Grid,
  Card,
  Button,
  Chip,
  Avatar,
  IconButton,
  TextField,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Switch,
  FormControlLabel,
  TablePagination,
  InputBase,
  InputAdornment
} from '@mui/material';
import {
  People,
  Store,
  Inventory,
  Block,
  CheckCircle,
  Edit,
  Add,
  Search,
  Delete,
  Clear,
  Badge,
  PersonAdd,
  PersonRemove
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import { productService } from '../services/productService';
import { subscriptionService } from '../services/subscriptionService';
import formuleAbonnementService from '../services/formuleAbonnementService';
import abonnementUtilisateurService from '../services/abonnementUtilisateurService';
import categorieService from '../services/categorieService';
import UserModal from '../components/admin/UserModal';
import BoutiqueModal from '../components/admin/BoutiqueModal';
import ProductModal from '../components/admin/ProductModal';
import SubscriptionPlanModal from '../components/admin/SubscriptionPlanModal';
import SubscriptionModal from '../components/admin/SubscriptionModal';
import ConfirmationModal from '../components/admin/ConfirmationModal';
import AdModal from '../components/admin/AdModal';
import CategoryModal from '../components/admin/CategoryModal';
import FormuleAbonnementModal from '../components/admin/FormuleAbonnementModal';
import AbonnementUtilisateurModal from '../components/admin/AbonnementUtilisateurModal';
import Notification from '../components/Notification';

const Admin = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);
  const [users, setUsers] = useState([]);
  const [boutiques, setBoutiques] = useState([]);
  const [products, setProducts] = useState([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [abonnementsUtilisateur, setAbonnementsUtilisateur] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // États pour les notifications
  const [notification, setNotification] = useState({ message: '', type: 'success' });

  // États pour les filtres de recherche
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [userSearchInput, setUserSearchInput] = useState(''); // Valeur temporaire dans le champ
  const [boutiqueSearchTerm, setBoutiqueSearchTerm] = useState('');
  const [boutiqueSearchInput, setBoutiqueSearchInput] = useState(''); // Valeur temporaire dans le champ
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [productSearchInput, setProductSearchInput] = useState(''); // Valeur temporaire dans le champ
  const [subscriptionPlanSearchTerm, setSubscriptionPlanSearchTerm] = useState('');
  const [subscriptionPlanSearchInput, setSubscriptionPlanSearchInput] = useState('');
  const [subscriptionSearchTerm, setSubscriptionSearchTerm] = useState('');
  const [subscriptionSearchInput, setSubscriptionSearchInput] = useState('');
  const [adSearchTerm, setAdSearchTerm] = useState('');
  const [adSearchInput, setAdSearchInput] = useState(''); // Valeur temporaire dans le champ
  const [abonnementUtilisateurSearchTerm, setAbonnementUtilisateurSearchTerm] = useState('');
  const [abonnementUtilisateurSearchInput, setAbonnementUtilisateurSearchInput] = useState('');

  // États pour la pagination
  const [userPage, setUserPage] = useState(0);
  const [userRowsPerPage, setUserRowsPerPage] = useState(10);
  const [boutiquePage, setBoutiquePage] = useState(0);
  const [boutiqueRowsPerPage, setBoutiqueRowsPerPage] = useState(10);
  const [productPage, setProductPage] = useState(0);
  const [productRowsPerPage, setProductRowsPerPage] = useState(10);
  const [subscriptionPlanPage, setSubscriptionPlanPage] = useState(0);
  const [subscriptionPlanRowsPerPage, setSubscriptionPlanRowsPerPage] = useState(10);
  const [subscriptionPlanTotal, setSubscriptionPlanTotal] = useState(0);
  const [subscriptionPage, setSubscriptionPage] = useState(0);
  const [subscriptionRowsPerPage, setSubscriptionRowsPerPage] = useState(10);
  const [abonnementUtilisateurPage, setAbonnementUtilisateurPage] = useState(0);
  const [abonnementUtilisateurRowsPerPage, setAbonnementUtilisateurRowsPerPage] = useState(10);
  const [subscriptionTotal, setSubscriptionTotal] = useState(0);
  const [adPage, setAdPage] = useState(0);
  const [adRowsPerPage, setAdRowsPerPage] = useState(10);
  const [abonnementUtilisateurTotal, setAbonnementUtilisateurTotal] = useState(0);

  // États pour les données filtrées (pour éviter les re-renders)
  const [filteredUsersData, setFilteredUsersData] = useState([]);
  const [filteredUsersTotal, setFilteredUsersTotal] = useState(0);
  const [filteredBoutiquesData, setFilteredBoutiquesData] = useState([]);
  const [filteredBoutiquesTotal, setFilteredBoutiquesTotal] = useState(0);
  const [filteredProductsData, setFilteredProductsData] = useState([]);
  const [filteredProductsTotal, setFilteredProductsTotal] = useState(0);
  const [filteredSubscriptionPlansData, setFilteredSubscriptionPlansData] = useState([]);
  const [filteredSubscriptionPlansTotal, setFilteredSubscriptionPlansTotal] = useState(0);
  const [filteredSubscriptionsData, setFilteredSubscriptionsData] = useState([]);
  const [filteredSubscriptionsTotal, setFilteredSubscriptionsTotal] = useState(0);
  const [filteredAdsData, setFilteredAdsData] = useState([]);
  const [filteredAdsTotal, setFilteredAdsTotal] = useState(0);

  // États pour les modales
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [boutiqueModalOpen, setBoutiqueModalOpen] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [adModalOpen, setAdModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedBoutique, setSelectedBoutique] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [subscriptionPlanModalOpen, setSubscriptionPlanModalOpen] = useState(false);
  const [formuleAbonnementModalOpen, setFormuleAbonnementModalOpen] = useState(false);
  const [subscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [abonnementUtilisateurModalOpen, setAbonnementUtilisateurModalOpen] = useState(false);
  const [selectedSubscriptionPlan, setSelectedSubscriptionPlan] = useState(null);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [selectedAbonnementUtilisateur, setSelectedAbonnementUtilisateur] = useState(null);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [togglingCategories, setTogglingCategories] = useState(new Set());
  const [localCategoryStatuses, setLocalCategoryStatuses] = useState(new Map());
  
  // États pour le modal de confirmation
  const [confirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [confirmationData, setConfirmationData] = useState({
    title: '',
    message: '',
    onConfirm: null,
    loading: false
  });
  const [selectedAd, setSelectedAd] = useState(null);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // Fonction pour ouvrir le modal de confirmation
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
    setConfirmationData(prev => ({ ...prev, loading: true }));
    
    try {
      if (confirmationData.action === 'deleteCategory') {
        await categorieService.deleteCategory(confirmationData.data.id);
        showNotification(`Catégorie "${confirmationData.data.name}" supprimée avec succès`);
        // Recharger l'onglet actuel si c'est l'onglet catégories
        if (activeTab === 7) {
          loadCategories(true);
        }
      } else if (confirmationData.onConfirm) {
        // Gestion des autres actions existantes
        await confirmationData.onConfirm();
      }
      
      closeConfirmationModal();
    } catch (error) {
      console.error('Erreur lors de la confirmation:', error);
      showNotification(
        error.response?.data?.message || 'Erreur lors de la suppression de la catégorie',
        'error'
      );
    } finally {
      setConfirmationData(prev => ({ ...prev, loading: false }));
    }
  };

  // Fonctions pour gérer les notifications
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
  };

  const clearNotification = () => {
    setNotification({ message: '', type: 'success' });
  };

  // Fonctions de gestion de pagination
  const handleUserPageChange = (event, newPage) => {
    setUserPage(newPage);
  };

  const handleUserRowsPerPageChange = (event) => {
    setUserRowsPerPage(parseInt(event.target.value, 10));
    setUserPage(0);
  };

  const handleBoutiquePageChange = (event, newPage) => {
    setBoutiquePage(newPage);
  };

  const handleBoutiqueRowsPerPageChange = (event) => {
    setBoutiqueRowsPerPage(parseInt(event.target.value, 10));
    setBoutiquePage(0);
  };

  const handleProductPageChange = (event, newPage) => {
    setProductPage(newPage);
  };

  const handleProductRowsPerPageChange = (event) => {
    setProductRowsPerPage(parseInt(event.target.value, 10));
    setProductPage(0);
  };

  const handleAdPageChange = (event, newPage) => {
    setAdPage(newPage);
  };

  const handleAdRowsPerPageChange = (event) => {
    setAdRowsPerPage(parseInt(event.target.value, 10));
    setAdPage(0);
  };

  // Fonctions de gestion de recherche avec bouton
  const handleUserSearch = () => {
    setUserSearchTerm(userSearchInput);
    setUserPage(0); // Réinitialiser la page
  };

  const handleUserSearchClear = () => {
    setUserSearchInput('');
    setUserSearchTerm('');
    setUserPage(0);
  };

  const handleBoutiqueSearch = () => {
    setBoutiqueSearchTerm(boutiqueSearchInput);
    setBoutiquePage(0); // Réinitialiser la page
  };

  const handleBoutiqueSearchClear = () => {
    setBoutiqueSearchInput('');
    setBoutiqueSearchTerm('');
    setBoutiquePage(0);
  };

  const handleProductSearch = () => {
    setProductSearchTerm(productSearchInput);
    setProductPage(0); // Réinitialiser la page
  };

  const handleProductSearchClear = () => {
    setProductSearchInput('');
    setProductSearchTerm('');
    setProductPage(0);
  };

  const handleSubscriptionPlanSearch = () => {
    setSubscriptionPlanSearchTerm(subscriptionPlanSearchInput);
    setSubscriptionPlanPage(0); // Réinitialiser la page
    // Recharger les données avec le nouveau terme de recherche
    loadSubscriptionPlans();
  };

  const handleSubscriptionPlanSearchClear = () => {
    setSubscriptionPlanSearchInput('');
    setSubscriptionPlanSearchTerm('');
    setSubscriptionPlanPage(0);
    // Recharger les données sans filtre
    loadSubscriptionPlans();
  };

  const handleAbonnementUtilisateurSearch = () => {
    setAbonnementUtilisateurSearchTerm(abonnementUtilisateurSearchInput);
    setAbonnementUtilisateurPage(0);
    loadAbonnementsUtilisateur();
  };

  const handleAbonnementUtilisateurSearchClear = () => {
    setAbonnementUtilisateurSearchInput('');
    setAbonnementUtilisateurSearchTerm('');
    setAbonnementUtilisateurPage(0);
    loadAbonnementsUtilisateur();
  };

  // Handlers pour la pagination des formules d'abonnement
  const handleSubscriptionPlanPageChange = (event, newPage) => {
    setSubscriptionPlanPage(newPage);
  };

  const handleSubscriptionPlanRowsPerPageChange = (event) => {
    setSubscriptionPlanRowsPerPage(parseInt(event.target.value, 10));
    setSubscriptionPlanPage(0);
  };

  // Handlers pour la pagination des abonnements
  const handleSubscriptionPageChange = (event, newPage) => {
    setSubscriptionPage(newPage);
  };

  const handleSubscriptionRowsPerPageChange = (event) => {
    setSubscriptionRowsPerPage(parseInt(event.target.value, 10));
    setSubscriptionPage(0);
  };

  // Handlers pour la pagination des abonnements utilisateur
  const handleAbonnementUtilisateurPageChange = (event, newPage) => {
    setAbonnementUtilisateurPage(newPage);
  };

  const handleAbonnementUtilisateurRowsPerPageChange = (event) => {
    setAbonnementUtilisateurRowsPerPage(parseInt(event.target.value, 10));
    setAbonnementUtilisateurPage(0);
  };



  // Fonction pour recharger intelligemment selon l'onglet actif
  const reloadCurrentTab = () => {
   /* if (activeTab === 0) {
      loadUsers();
    } else if (activeTab === 1) {
      loadBoutiques();
    } else if (activeTab === 2) {
      loadProducts();
    } else if (activeTab === 3) {
      loadSubscriptionPlans();
    } else if (activeTab === 4) {
      loadSubscriptions();
    } else if (activeTab === 5) {
      loadAbonnementsUtilisateur();
    } else if (activeTab === 7) {
      loadCategories(true);
    }*/
  };

  // useEffect pour mettre à jour les utilisateurs filtrés
  useEffect(() => {
    let filtered = users;
    if (userSearchTerm) {
      const searchLower = userSearchTerm.toLowerCase();
      filtered = users.filter(user =>
        user.name.toLowerCase().includes(searchLower) ||
        (user.email && user.email.toLowerCase().includes(searchLower)) ||
        (user.phone && user.phone.includes(searchLower)) ||
        user.role.toLowerCase().includes(searchLower)
      );
    }

    // Appliquer la pagination
    const startIndex = userPage * userRowsPerPage;
    const endIndex = startIndex + userRowsPerPage;

    setFilteredUsersData(filtered.slice(startIndex, endIndex));
    setFilteredUsersTotal(filtered.length);
  }, [users, userSearchTerm, userPage, userRowsPerPage]);

  // useEffect pour mettre à jour les boutiques filtrées
  useEffect(() => {
    let filtered = boutiques;
    if (boutiqueSearchTerm) {
      const searchLower = boutiqueSearchTerm.toLowerCase();
      filtered = boutiques.filter(boutique =>
        boutique.name.toLowerCase().includes(searchLower) ||
        (boutique.description && boutique.description.toLowerCase().includes(searchLower)) ||
        boutique.address.toLowerCase().includes(searchLower) ||
        boutique.quartier.toLowerCase().includes(searchLower) ||
        (boutique.user && boutique.user.name.toLowerCase().includes(searchLower))
      );
    }

    // Appliquer la pagination
    const startIndex = boutiquePage * boutiqueRowsPerPage;
    const endIndex = startIndex + boutiqueRowsPerPage;

    setFilteredBoutiquesData(filtered.slice(startIndex, endIndex));
    setFilteredBoutiquesTotal(filtered.length);
  }, [boutiques, boutiqueSearchTerm, boutiquePage, boutiqueRowsPerPage]);

  // useEffect pour mettre à jour les produits filtrés
  useEffect(() => {
    let filtered = products;
    if (productSearchTerm) {
      const searchLower = productSearchTerm.toLowerCase();
      filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        (product.description && product.description.toLowerCase().includes(searchLower)) ||
        (product.category && product.category.toLowerCase().includes(searchLower)) ||
        product.price.toString().includes(searchLower) ||
        (product.boutique && product.boutique.name.toLowerCase().includes(searchLower))
      );
    }

    // Appliquer la pagination
    const startIndex = productPage * productRowsPerPage;
    const endIndex = startIndex + productRowsPerPage;

    setFilteredProductsData(filtered.slice(startIndex, endIndex));
    setFilteredProductsTotal(filtered.length);
  }, [products, productSearchTerm, productPage, productRowsPerPage]);

  // useEffect pour recharger les formules d'abonnement quand les paramètres changent
  useEffect(() => {
    if (activeTab === 3) {
      loadSubscriptionPlans();
    }
  }, [subscriptionPlanPage, subscriptionPlanRowsPerPage, activeTab]);

  // useEffect pour recharger les abonnements quand les paramètres changent
  useEffect(() => {
    if (activeTab === 4) {
      loadSubscriptions();
    }
  }, [subscriptionPage, subscriptionRowsPerPage, subscriptionSearchTerm, activeTab]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers();
      setUsers(data.users);
    } catch (err) {
      showNotification('Erreur lors du chargement des utilisateurs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadBoutiques = async () => {
    try {
      setLoading(true);
      const data = await adminService.getBoutiques();
      setBoutiques(data.boutiques);
    } catch (err) {
      showNotification('Erreur lors du chargement des boutiques', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await adminService.getProducts();
      setProducts(data.products);
    } catch (err) {
      showNotification('Erreur lors du chargement des produits', 'error');
    } finally {
      setLoading(false);
    }
  };


  const loadSubscriptionPlans = async () => {
    try {
      setLoading(true);
      const params = {
        search: subscriptionPlanSearchTerm
      };
      const data = await formuleAbonnementService.getFormules(params);
      setSubscriptionPlans(data.data || []);
      setSubscriptionPlanTotal(data.count || 0);
    } catch (err) {
      showNotification('Erreur lors du chargement des formules d\'abonnement', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      const params = {
        page: subscriptionPage + 1,
        limit: subscriptionRowsPerPage,
        search: ''
      };
      const data = await subscriptionService.getSubscriptions(params);
      setSubscriptions(data.subscriptions);
      setSubscriptionTotal(data.total || 0);
    } catch (err) {
      showNotification('Erreur lors du chargement des abonnements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadAbonnementsUtilisateur = async () => {
    try {
      setLoading(true);
      const params = {
        search: abonnementUtilisateurSearchTerm
      };
      const data = await abonnementUtilisateurService.getAbonnements(params);
      setAbonnementsUtilisateur(data.data || []);
      setAbonnementUtilisateurTotal(data.count || 0);
    } catch (err) {
      showNotification('Erreur lors du chargement des abonnements utilisateur', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async (clearLocalStatuses = false) => {
    try {
      setLoading(true);
      const data = await categorieService.getAllCategories();
      setCategories(data);
      // Nettoyer l'état local des statuts seulement si demandé
      if (clearLocalStatuses) {
        setLocalCategoryStatuses(new Map());
      }
    } catch (err) {
      showNotification('Erreur lors du chargement des catégories', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, isBlocked) => {
    try {
      await adminService.blockUser(userId, isBlocked);
      showNotification(`Utilisateur ${isBlocked ? 'bloqué' : 'débloqué'} avec succès`);
      // Recharger seulement si on est sur l'onglet utilisateurs
      if (activeTab === 0) {
        loadUsers();
      }
    } catch (err) {
      showNotification('Erreur lors de la modification du statut', 'error');
    }
  };

  const toggleBoutiqueStatus = async (boutiqueId, isActive) => {
    try {
      await adminService.updateBoutiqueStatus(boutiqueId, isActive);
      showNotification(`Boutique ${isActive ? 'activée' : 'désactivée'} avec succès`);
      // Recharger seulement si on est sur l'onglet boutiques
      if (activeTab === 1) {
        loadBoutiques();
      }
    } catch (err) {
      showNotification('Erreur lors de la modification du statut de la boutique', 'error');
    }
  };

  const toggleProductStatus = async (productId, isActive) => {
    try {
      await adminService.updateProductStatus(productId, isActive);
      showNotification(`Produit ${isActive ? 'activé' : 'désactivé'} avec succès`);
      // Recharger seulement si on est sur l'onglet produits
      if (activeTab === 2) {
        loadProducts();
      }
    } catch (err) {
      showNotification('Erreur lors de la modification du statut du produit', 'error');
    }
  };


  useEffect(() => {
    // Charger les données seulement si on change d'onglet
    if (activeTab === 0) {
      loadUsers();
    } else if (activeTab === 1) {
      loadBoutiques();
    } else if (activeTab === 2) {
      loadProducts();
    } else if (activeTab === 3) {
      loadSubscriptionPlans();
    } else if (activeTab === 4) {
      loadSubscriptions();
    } else if (activeTab === 5) {
      // TODO: Implémenter loadAnnonces() quand la fonction sera créée
    } else if (activeTab === 6) {
      // TODO: Implémenter loadCommandes() quand la fonction sera créée
    } else if (activeTab === 7) {
      loadCategories(true);
    }
  }, [activeTab]);

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  // Vérifier si l'utilisateur est admin
  if (user?.role !== 'ADMIN') {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">
          Accès refusé. Seuls les administrateurs peuvent accéder à cette page.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
       Espace d'Administration
      </Typography>

      {/* Statistiques globales */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.light', color: 'white' }}>
            <People sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {users.length}
            </Typography>
            <Typography variant="body2">Utilisateurs</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'success.light', color: 'white' }}>
            <Store sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {boutiques.length}
            </Typography>
            <Typography variant="body2">Boutiques</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'warning.light', color: 'white' }}>
            <Inventory sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {products.length}
            </Typography>
            <Typography variant="body2">Produits</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ p: 2, textAlign: 'center', bgcolor: 'info.light', color: 'white' }}>
            <CheckCircle sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {products.filter(p => p.isActive).length}
            </Typography>
            <Typography variant="body2">Produits disponibles</Typography>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
        </Grid>
      </Grid>

      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 3, borderColor: 'divider', width: '100%' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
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
            <Tab label="Utilisateurs" />
            <Tab label="Boutiques" />
            <Tab label="Produits" />
            <Tab label="Formules d'Abonnement" />
            <Tab label="Abonnements Utilisateur" />
            <Tab label="Annonces" />
            <Tab label="Commandes" />
            <Tab label="Catégories" />
          </Tabs>
        </Box>

        {/* Onglet Utilisateurs */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">Gestion des Utilisateurs</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setUserModalOpen(true)}
            >
              Ajouter un utilisateur
            </Button>
          </Box>

          {/* Zone de recherche style navbar pour les utilisateurs */}
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                handleUserSearch();
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f5f5f5',
                borderRadius: 2,
                px: 2,
                py: 0.5,
                width: 400,
                '&:hover': {
                  backgroundColor: '#eeeeee'
                },
                '&:focus-within': {
                  backgroundColor: 'white',
                  boxShadow: '0 0 0 2px #1976d2'
                }
              }}
            >
              <Search sx={{ color: 'text.secondary', mr: 1 }} />
              <InputBase
                placeholder="Rechercher des utilisateurs..."
                value={userSearchInput}
                onChange={(e) => setUserSearchInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleUserSearch();
                  }
                }}
                sx={{ flexGrow: 1 }}
                autoFocus={userSearchInput.length > 0}
              />
            </Box>
            
            {userSearchInput && (
              <Button
                variant="outlined"
                onClick={handleUserSearchClear}
                sx={{ minWidth: 80 }}
              >
                Effacer
              </Button>
            )}
            
            {userSearchTerm && (
              <Typography variant="caption" color="text.secondary">
                {filteredUsersTotal} résultats
              </Typography>
            )}
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Utilisateur</TableCell>
                  <TableCell>Email/Téléphone</TableCell>
                  <TableCell>Rôle</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsersData.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar src={user.profilePhoto} sx={{ mr: 2 }}>
                          {user.name?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2">{user.name}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {user.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {user.email || user.phone}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        color={user.role === 'ADMIN' ? 'error' : user.role === 'VENDOR' ? 'warning' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.isBlocked ? 'Bloqué' : 'Actif'}
                        color={user.isBlocked ? 'error' : 'success'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => {
                        setSelectedUser(user);
                        setUserModalOpen(true);
                      }}>
                        <Edit />
                      </IconButton>
                      <IconButton onClick={() => toggleUserStatus(user.id, !user.isBlocked)}>
                        {user.isBlocked ? <CheckCircle /> : <Block />}
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination pour les utilisateurs */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredUsersTotal}
            rowsPerPage={userRowsPerPage}
            page={userPage}
            onPageChange={handleUserPageChange}
            onRowsPerPageChange={handleUserRowsPerPageChange}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </TabPanel>

        {/* Onglet Boutiques */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6">Gestion des Boutiques</Typography>
              <Typography variant="body2" color="text.secondary">
                {boutiques.filter(b => b.isActive).length} actives / {boutiques.filter(b => !b.isActive).length} inactives
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                color="success"
                onClick={() => {
                  const activeCount = boutiques.filter(b => !b.isActive).length;
                  if (activeCount > 0) {
                    openConfirmationModal(
                      'Activer les boutiques',
                      `Activer ${activeCount} boutique(s) inactive(s) ?`,
                      async () => {
                        boutiques.filter(b => !b.isActive).forEach(boutique => {
                          toggleBoutiqueStatus(boutique.id, true);
                        });
                      }
                    );
                  }
                }}
                disabled={boutiques.filter(b => !b.isActive).length === 0}
              >
                Activer toutes
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => {
                  const inactiveCount = boutiques.filter(b => b.isActive).length;
                  if (inactiveCount > 0) {
                    openConfirmationModal(
                      'Désactiver les boutiques',
                      `Désactiver ${inactiveCount} boutique(s) active(s) ?`,
                      async () => {
                        boutiques.filter(b => b.isActive).forEach(boutique => {
                          toggleBoutiqueStatus(boutique.id, false);
                        });
                      }
                    );
                  }
                }}
                disabled={boutiques.filter(b => b.isActive).length === 0}
              >
                Désactiver toutes
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setBoutiqueModalOpen(true)}
              >
                Ajouter une boutique
              </Button>
            </Box>
          </Box>

          {/* Zone de recherche style navbar pour les boutiques */}
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                handleBoutiqueSearch();
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f5f5f5',
                borderRadius: 2,
                px: 2,
                py: 0.5,
                width: 400,
                '&:hover': {
                  backgroundColor: '#eeeeee'
                },
                '&:focus-within': {
                  backgroundColor: 'white',
                  boxShadow: '0 0 0 2px #1976d2'
                }
              }}
            >
              <Search sx={{ color: 'text.secondary', mr: 1 }} />
              <InputBase
                placeholder="Rechercher des boutiques..."
                value={boutiqueSearchInput}
                onChange={(e) => setBoutiqueSearchInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleBoutiqueSearch();
                  }
                }}
                sx={{ flexGrow: 1 }}
                autoFocus={userSearchInput.length > 0}
              />
            </Box>
            
            {boutiqueSearchInput && (
              <Button
                variant="outlined"
                onClick={handleBoutiqueSearchClear}
                sx={{ minWidth: 80 }}
              >
                Effacer
              </Button>
            )}
            
            {boutiqueSearchTerm && (
              <Typography variant="caption" color="text.secondary">
                {filteredBoutiquesTotal} résultats
              </Typography>
            )}
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Boutique</TableCell>
                  <TableCell>Propriétaire</TableCell>
                  <TableCell>Adresse</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBoutiquesData.map((boutique) => (
                  <TableRow key={boutique.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar src={boutique.logo} sx={{ mr: 2 }}>
                          {boutique.name?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                            {boutique.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {boutique.id}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {boutique.description}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          {boutique.user?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {boutique.user?.email || boutique.user?.phone}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {boutique.address}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {boutique.quartier}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={boutique.isActive}
                              onChange={() => toggleBoutiqueStatus(boutique.id, !boutique.isActive)}
                              color="success"
                            />
                          }
                          label={
                            <Chip
                              label={boutique.isActive ? 'Disponible' : 'Indisponible'}
                              color={boutique.isActive ? 'success' : 'error'}
                              size="small"
                              variant="outlined"
                            />
                          }
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          onClick={() => {
                            setSelectedBoutique(boutique);
                            setBoutiqueModalOpen(true);
                          }}
                          color="primary"
                          title="Modifier la boutique"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton 
                          onClick={() => toggleBoutiqueStatus(boutique.id, !boutique.isActive)}
                          color={boutique.isActive ? 'error' : 'success'}
                          title={boutique.isActive ? 'Désactiver la boutique' : 'Activer la boutique'}
                        >
                          {boutique.isActive ? <Block /> : <CheckCircle />}
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination pour les boutiques */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredBoutiquesTotal}
            rowsPerPage={boutiqueRowsPerPage}
            page={boutiquePage}
            onPageChange={handleBoutiquePageChange}
            onRowsPerPageChange={handleBoutiqueRowsPerPageChange}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </TabPanel>

        {/* Onglet Produits */}
        <TabPanel value={activeTab} index={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6">Gestion des Produits</Typography>
              <Typography variant="body2" color="text.secondary">
                {products.filter(p => p.isActive).length} actifs / {products.filter(p => !p.isActive).length} inactifs
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                color="success"
                onClick={() => {
                  const activeCount = products.filter(p => !p.isActive).length;
                  if (activeCount > 0) {
                    openConfirmationModal(
                      'Activer les produits',
                      `Activer ${activeCount} produit(s) inactif(s) ?`,
                      async () => {
                        products.filter(p => !p.isActive).forEach(product => {
                          toggleProductStatus(product.id, true);
                        });
                      }
                    );
                  }
                }}
                disabled={products.filter(p => !p.isActive).length === 0}
              >
                Activer tous
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => {
                  const inactiveCount = products.filter(p => p.isActive).length;
                  if (inactiveCount > 0) {
                    openConfirmationModal(
                      'Désactiver les produits',
                      `Désactiver ${inactiveCount} produit(s) actif(s) ?`,
                      async () => {
                        products.filter(p => p.isActive).forEach(product => {
                          toggleProductStatus(product.id, false);
                        });
                      }
                    );
                  }
                }}
                disabled={products.filter(p => p.isActive).length === 0}
              >
                Désactiver tous
              </Button>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setProductModalOpen(true)}
              >
                Ajouter un produit
              </Button>
            </Box>
          </Box>

          {/* Zone de recherche style navbar pour les produits */}
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                handleProductSearch();
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#f5f5f5',
                borderRadius: 2,
                px: 2,
                py: 0.5,
                width: 400,
                '&:hover': {
                  backgroundColor: '#eeeeee'
                },
                '&:focus-within': {
                  backgroundColor: 'white',
                  boxShadow: '0 0 0 2px #1976d2'
                }
              }}
            >
              <Search sx={{ color: 'text.secondary', mr: 1 }} />
              <InputBase
                placeholder="Rechercher des produits..."
                value={productSearchInput}
                onChange={(e) => setProductSearchInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleProductSearch();
                  }
                }}
                sx={{ flexGrow: 1 }}
                autoFocus={userSearchInput.length > 0}
              />
            </Box>
            
            {productSearchInput && (
              <Button
                variant="outlined"
                onClick={handleProductSearchClear}
                sx={{ minWidth: 80 }}
              >
                Effacer
              </Button>
            )}
            
            {productSearchTerm && (
              <Typography variant="caption" color="text.secondary">
                {filteredProductsTotal} résultats
              </Typography>
            )}
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Produit</TableCell>
                  <TableCell>Prix</TableCell>
                  <TableCell>Stock</TableCell>
                  <TableCell>Catégorie</TableCell>
                  <TableCell>Boutique</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProductsData.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar src={product.images?.[0]} sx={{ mr: 2 }}>
                          {product.name?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                            {product.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {product.id}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {product.description}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        {product.price} FCFA
                      </Typography>
                    </TableCell>
                    <TableCell>{product.price} fcfa</TableCell>
                    <TableCell>{product.stockQuantity}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {product.stockQuantity || 0} unité(s)
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={product.category || 'Non définie'}
                        color="default"
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          {product.boutique?.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {product.boutique?.user?.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={product.isActive}
                              onChange={() => toggleProductStatus(product.id, !product.isActive)}
                              color="success"
                            />
                          }
                          label={
                            <Chip
                              label={product.isActive ? 'Disponible' : 'Indisponible'}
                              color={product.isActive ? 'success' : 'error'}
                              size="small"
                              variant="outlined"
                            />
                          }
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          onClick={() => {
                            setSelectedProduct(product);
                            setProductModalOpen(true);
                          }}
                          color="primary"
                          title="Modifier le produit"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton 
                          onClick={() => toggleProductStatus(product.id, !product.isActive)}
                          color={product.isActive ? 'error' : 'success'}
                          title={product.isActive ? 'Désactiver le produit' : 'Activer le produit'}
                        >
                          {product.isActive ? <Block /> : <CheckCircle />}
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination pour les produits */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredProductsTotal}
            rowsPerPage={productRowsPerPage}
            page={productPage}
            onPageChange={handleProductPageChange}
            onRowsPerPageChange={handleProductRowsPerPageChange}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </TabPanel>


        {/* Onglet Formules d'Abonnement */}
        <TabPanel value={activeTab} index={3}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6">Gestion des Formules d'Abonnement</Typography>
              <Typography variant="body2" color="text.secondary">
                {subscriptionPlanTotal} formule(s) d'abonnement disponible(s)
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setFormuleAbonnementModalOpen(true)}
            >
              Ajouter une formule
            </Button>
          </Box>

          {/* Barre de recherche */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Rechercher par code, intitulé ou description..."
              value={subscriptionPlanSearchInput}
              onChange={(e) => setSubscriptionPlanSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubscriptionPlanSearch()}
              sx={{ minWidth: 300 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: subscriptionPlanSearchInput && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={handleSubscriptionPlanSearchClear}
                      edge="end"
                    >
                      <Clear />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <Button
              variant="outlined"
              onClick={handleSubscriptionPlanSearch}
              disabled={!subscriptionPlanSearchInput}
            >
              Rechercher
            </Button>
            {subscriptionPlanSearchTerm && (
              <Button
                variant="text"
                onClick={handleSubscriptionPlanSearchClear}
                startIcon={<Clear />}
              >
                Effacer
              </Button>
            )}
            
            {subscriptionPlanSearchTerm && (
              <Typography variant="caption" color="text.secondary">
                {subscriptionPlanTotal} résultats
              </Typography>
            )}
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Code</TableCell>
                  <TableCell>Libellé</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Prix</TableCell>
                  <TableCell>Nb Produits</TableCell>
                  <TableCell>Date de création</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {subscriptionPlans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <Chip
                        label={plan.code}
                        color="primary"
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                        {plan.libelle}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {plan.description || 'Aucune description'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                        {plan.prix ? `${plan.prix} FCFA` : 'Non défini'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                        {plan.nombreProduit || 0}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(plan.dateCreation).toLocaleDateString('fr-FR')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={plan.statut ? 'Actif' : 'Inactif'}
                        color={plan.statut ? 'success' : 'error'}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          onClick={() => {
                            setSelectedSubscriptionPlan(plan);
                            setFormuleAbonnementModalOpen(true);
                          }}
                          color="primary"
                          title="Modifier la formule"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton 
                          onClick={() => {
                            openConfirmationModal(
                              `${plan.statut ? 'Désactiver' : 'Activer'} la formule`,
                              `Êtes-vous sûr de vouloir ${plan.statut ? 'désactiver' : 'activer'} la formule "${plan.libelle}" ?`,
                              async () => {
                                try {
                                  await formuleAbonnementService.toggleFormuleStatus(plan.id);
                                  showNotification(`Formule ${plan.statut ? 'désactivée' : 'activée'} avec succès`);
                                  loadSubscriptionPlans();
                                } catch (err) {
                                  showNotification('Erreur lors de la modification du statut', 'error');
                                  throw err;
                                }
                              }
                            );
                          }}
                          color={plan.statut ? 'error' : 'success'}
                          title={plan.statut ? 'Désactiver la formule' : 'Activer la formule'}
                        >
                          {plan.statut ? <Block /> : <CheckCircle />}
                        </IconButton>
                        <IconButton 
                          onClick={() => {
                            openConfirmationModal(
                              'Supprimer la formule d\'abonnement',
                              `Êtes-vous sûr de vouloir supprimer la formule "${plan.libelle}" ?`,
                              async () => {
                                try {
                                  await formuleAbonnementService.deleteFormule(plan.id);
                                  showNotification('Formule d\'abonnement supprimée avec succès');
                                  loadSubscriptionPlans();
                                } catch (err) {
                                  showNotification('Erreur lors de la suppression', 'error');
                                  throw err; // Re-throw pour que le modal reste ouvert en cas d'erreur
                                }
                              }
                            );
                          }}
                          color="error"
                          title="Supprimer la formule"
                        >
                          <Block />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={subscriptionPlanTotal}
            rowsPerPage={subscriptionPlanRowsPerPage}
            page={subscriptionPlanPage}
            onPageChange={handleSubscriptionPlanPageChange}
            onRowsPerPageChange={handleSubscriptionPlanRowsPerPageChange}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => 
              `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
            }
          />
        </TabPanel>

        

        {/* Onglet Abonnements Utilisateur */}
        <TabPanel value={activeTab} index={4}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6">Gestion des Abonnements Utilisateur</Typography>
              <Typography variant="body2" color="text.secondary">
                {abonnementUtilisateurTotal} abonnement(s) utilisateur attribué(s)
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setAbonnementUtilisateurModalOpen(true)}
            >
              Attribuer un abonnement
            </Button>
          </Box>

          {/* Barre de recherche */}
          <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
            <TextField
              size="small"
              placeholder="Rechercher par utilisateur ou formule..."
              value={abonnementUtilisateurSearchInput}
              onChange={(e) => setAbonnementUtilisateurSearchInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAbonnementUtilisateurSearch()}
              sx={{ minWidth: 300 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: abonnementUtilisateurSearchInput && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={handleAbonnementUtilisateurSearchClear}
                      edge="end"
                    >
                      <Clear />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            <Button
              variant="outlined"
              onClick={handleAbonnementUtilisateurSearch}
              disabled={!abonnementUtilisateurSearchInput}
            >
              Rechercher
            </Button>
            {abonnementUtilisateurSearchTerm && (
              <Button
                variant="text"
                onClick={handleAbonnementUtilisateurSearchClear}
                startIcon={<Clear />}
              >
                Effacer
              </Button>
            )}
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Utilisateur</TableCell>
                  <TableCell>Formule</TableCell>
                  <TableCell>Prix</TableCell>
                  <TableCell>Date de début</TableCell>
                  <TableCell>Date de fin</TableCell>
                  <TableCell>Statut</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {abonnementsUtilisateur.map((abonnement) => (
                  <TableRow key={abonnement.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar sx={{ width: 32, height: 32 }}>
                          {abonnement.user?.name?.charAt(0) || 'U'}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                            {abonnement.user?.name || 'Utilisateur inconnu'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {abonnement.user?.email || abonnement.user?.phone || 'N/A'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Chip
                          label={abonnement.formule?.code || 'N/A'}
                          color="primary"
                          size="small"
                          variant="outlined"
                          sx={{ mb: 0.5 }}
                        />
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                          {abonnement.formule?.libelle || 'Formule inconnue'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                        {abonnement.formule?.prix ? `${abonnement.formule.prix} FCFA` : 'Non défini'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(abonnement.dateDebut).toLocaleDateString('fr-FR')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {abonnement.dateFin ? new Date(abonnement.dateFin).toLocaleDateString('fr-FR') : 'Illimitée'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        /*label={subscription.statut ? 'Actif' : 'Inactif'}
                        color={subscription.statut ? 'success' : 'error'}*/
                        label={abonnement.statut === 'actif' ? 'Actif' : abonnement.statut === 'inactif' ? 'Inactif' : 'Expiré'}
                        color={abonnement.statut === 'actif' ? 'success' : abonnement.statut === 'inactif' ? 'warning' : 'error'}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton 
                          onClick={() => {
                            setSelectedAbonnementUtilisateur(abonnement);
                            setAbonnementUtilisateurModalOpen(true);
                          }}
                          color="primary"
                          title="Modifier l'abonnement"
                        >
                          <Edit />
                        </IconButton>
                        <IconButton 
                          onClick={() => {
                            openConfirmationModal(
                              `${abonnement.statut === 'actif' ? 'Désactiver' : 'Activer'} l'abonnement`,
                              `Êtes-vous sûr de vouloir ${abonnement.statut === 'actif' ? 'désactiver' : 'activer'} l'abonnement de ${abonnement.user?.name} ?`,
                              async () => {
                                try {
                                  await abonnementUtilisateurService.toggleAbonnementStatus(abonnement.id);
                                  showNotification(`Abonnement ${abonnement.statut === 'actif' ? 'désactivé' : 'activé'} avec succès`);
                                  loadAbonnementsUtilisateur();
                                } catch (err) {
                                  showNotification('Erreur lors de la modification du statut', 'error');
                                  throw err;
                                }
                              }
                            );
                          }}
                          color={abonnement.statut === 'actif' ? 'error' : 'success'}
                          title={abonnement.statut === 'actif' ? 'Désactiver l\'abonnement' : 'Activer l\'abonnement'}
                        >
                          {abonnement.statut === 'actif' ? <Block /> : <CheckCircle />}
                        </IconButton>
                        <IconButton 
                          onClick={() => {
                            openConfirmationModal(
                              'Supprimer l\'abonnement',
                              `Êtes-vous sûr de vouloir supprimer définitivement l'abonnement de ${abonnement.user?.name} ?`,
                              async () => {
                                try {
                                  await abonnementUtilisateurService.deleteAbonnement(abonnement.id);
                                  showNotification('Abonnement supprimé avec succès');
                                  loadAbonnementsUtilisateur();
                                } catch (err) {
                                  showNotification('Erreur lors de la suppression de l\'abonnement', 'error');
                                  throw err;
                                }
                              }
                            );
                          }}
                          color="error"
                          title="Supprimer l'abonnement"
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={abonnementUtilisateurTotal}
            rowsPerPage={abonnementUtilisateurRowsPerPage}
            page={abonnementUtilisateurPage}
            onPageChange={handleAbonnementUtilisateurPageChange}
            onRowsPerPageChange={handleAbonnementUtilisateurRowsPerPageChange}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => 
              `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
            }
         
          />
        </TabPanel>

        {/* Onglet Annonces */}
        <TabPanel value={activeTab} index={5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6">Gestion des Annonces</Typography>
              <Typography variant="body2" color="text.secondary">
                Gestion des annonces publicitaires
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                // TODO: Implémenter l'ajout d'annonces
              }}
            >
              Ajouter une annonce
            </Button>
          </Box>

          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Fonctionnalité en cours de développement
            </Typography>
            <Typography variant="body2" color="text.secondary">
              La gestion des annonces sera bientôt disponible
            </Typography>
          </Box>
        </TabPanel>

        {/* Onglet Commandes */}
        <TabPanel value={activeTab} index={6}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6">Gestion des Commandes</Typography>
              <Typography variant="body2" color="text.secondary">
                Suivi et gestion des commandes
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                // TODO: Implémenter l'ajout de commandes
              }}
            >
              Nouvelle commande
            </Button>
          </Box>

          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Fonctionnalité en cours de développement
            </Typography>
            <Typography variant="body2" color="text.secondary">
              La gestion des commandes sera bientôt disponible
            </Typography>
          </Box>
        </TabPanel>

        {/* Onglet Catégories */}
        <TabPanel value={activeTab} index={7}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6">Gestion des Catégories</Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => {
                setSelectedCategory(null);
                setCategoryModalOpen(true);
              }}
            >
              Ajouter une catégorie
            </Button>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Code</TableCell>
                  <TableCell>Libellé</TableCell>
                  <TableCell>Statut</TableCell>
                 {/* <TableCell>Nombre de produits</TableCell> */}
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {category.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {category.libelle}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Switch
                          checked={localCategoryStatuses.get(category.id) ?? category.statut}
                          disabled={togglingCategories.has(category.id)}
                          onChange={async () => {
                            const currentStatus = localCategoryStatuses.get(category.id) ?? category.statut;
                            const newStatus = !currentStatus;
                            const actionText = newStatus ? 'activée' : 'désactivée';
                            
                            // Mettre à jour l'état local immédiatement
                            setLocalCategoryStatuses(prev => new Map(prev).set(category.id, newStatus));
                            
                            // Ajouter la catégorie à l'état de chargement
                            setTogglingCategories(prev => new Set(prev).add(category.id));
                            
                            try {
                              const response = await categorieService.toggleCategoryStatus(category.id);
                              showNotification(
                                `Catégorie "${category.libelle}" ${actionText} avec succès`
                              );
                              // Mettre à jour l'état local avec la réponse de l'API
                              setLocalCategoryStatuses(prev => {
                                const newMap = new Map(prev);
                                newMap.set(category.id, response.category.statut);
                                return newMap;
                              });
                            } catch (error) {
                              console.error('Erreur lors du changement de statut:', error);
                              showNotification(
                                error.response?.data?.message || 'Erreur lors de la modification du statut',
                                'error'
                              );
                              // Revenir à l'état précédent en cas d'erreur
                              setLocalCategoryStatuses(prev => {
                                const newMap = new Map(prev);
                                newMap.delete(category.id);
                                return newMap;
                              });
                            } finally {
                              // Retirer la catégorie de l'état de chargement
                              setTogglingCategories(prev => {
                                const newSet = new Set(prev);
                                newSet.delete(category.id);
                                return newSet;
                              });
                            }
                          }}
                          color="primary"
                          size="small"
                        />
                        <Chip
                          label={(localCategoryStatuses.get(category.id) ?? category.statut) ? 'Actif' : 'Inactif'}
                          color={(localCategoryStatuses.get(category.id) ?? category.statut) ? 'success' : 'default'}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </TableCell>
                    {/*<TableCell>
                      <Typography variant="body2">
                        {category._count?.products || 0} produit(s)
                      </Typography>
                    </TableCell>*/}
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setSelectedCategory(category);
                            setCategoryModalOpen(true);
                          }}
                        >
                          <Edit />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => {
                            setConfirmationData({
                              title: 'Supprimer la catégorie',
                              message: `Êtes-vous sûr de vouloir supprimer la catégorie "${category.libelle}" ? Cette action est irréversible.`,
                              action: 'deleteCategory',
                              data: { id: category.id, name: category.libelle },
                              loading: false
                            });
                            setConfirmationModalOpen(true);
                          }}
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          {categories.length === 0 && !loading && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                Aucune catégorie trouvée
              </Typography>
            </Box>
          )}
        </TabPanel>
      </Paper>

      {/* Modales */}
      <UserModal
        open={userModalOpen}
        onClose={() => {
          setUserModalOpen(false);
          setSelectedUser(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet utilisateurs
          if (activeTab === 0) {
            reloadCurrentTab();
          }
        }}
        user={selectedUser}
      />

      <BoutiqueModal
        open={boutiqueModalOpen}
        onClose={() => {
          setBoutiqueModalOpen(false);
          setSelectedBoutique(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet boutiques
          if (activeTab === 1) {
            reloadCurrentTab();
          }
        }}
        boutique={selectedBoutique}
      />

      <ProductModal
        open={productModalOpen}
        onClose={() => {
          setProductModalOpen(false);
          setSelectedProduct(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet produits
          if (activeTab === 2) {
            reloadCurrentTab();
          }
        }}
        product={selectedProduct}
      />

      <FormuleAbonnementModal
        open={formuleAbonnementModalOpen}
        onClose={() => {
          setFormuleAbonnementModalOpen(false);
          setSelectedSubscriptionPlan(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet formules d'abonnement
          if (activeTab === 3) {
            loadSubscriptionPlans();
          }
        }}
        formule={selectedSubscriptionPlan}
      />

      <SubscriptionPlanModal
        open={subscriptionPlanModalOpen}
        onClose={() => {
          setSubscriptionPlanModalOpen(false);
          setSelectedSubscriptionPlan(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet formules d'abonnement
          if (activeTab === 3) {
            loadSubscriptionPlans();
          }
        }}
        plan={selectedSubscriptionPlan}
      />

      <SubscriptionModal
        open={subscriptionModalOpen}
        onClose={() => {
          setSubscriptionModalOpen(false);
          setSelectedSubscription(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet abonnements
          if (activeTab === 4) {
            loadSubscriptions();
          }
        }}
        subscription={selectedSubscription}
      />

      {/* Modal de catégorie */}
      <CategoryModal
        open={categoryModalOpen}
        onClose={() => {
          setCategoryModalOpen(false);
          setSelectedCategory(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet catégories
          if (activeTab === 7) {
            loadCategories(true);
          }
        }}
        category={selectedCategory}
      />

      {/* Modal d'abonnement utilisateur */}
      <AbonnementUtilisateurModal
        open={abonnementUtilisateurModalOpen}
        onClose={() => {
          setAbonnementUtilisateurModalOpen(false);
          setSelectedAbonnementUtilisateur(null);
        }}
        onSave={(abonnement) => {
          showNotification(selectedAbonnementUtilisateur ? 'Abonnement modifié avec succès' : 'Abonnement créé avec succès');
          loadAbonnementsUtilisateur();
        }}
        abonnement={selectedAbonnementUtilisateur}
        isEdit={!!selectedAbonnementUtilisateur}
      />

      {/* Modal de confirmation */}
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
        ></ConfirmationModal>
      <AdModal
        open={adModalOpen}
        onClose={() => {
          setAdModalOpen(false);
          setSelectedAd(null);
        }}
        onSuccess={(message) => {
          showNotification(message);
          // Recharger l'onglet actuel si c'est l'onglet annonces
          if (activeTab === 3) {
            reloadCurrentTab();
          }
        }}
        ad={selectedAd}
      />

      {/* Composant de notification avec auto-dismiss */}
      <Notification
        message={notification.message}
        type={notification.type}
        onClose={clearNotification}
      />
    </Container>
  );
};

export default Admin;
