import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Radio,
  RadioGroup,
  Avatar,
  IconButton,
  Stack,
  Chip,
  Divider
} from '@mui/material';
import {
  Close,
  Visibility,
  VisibilityOff,
  Upload,
  Person,
  Business,
  Store
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'CUSTOMER',
    businessName: '',
    wantsBoutique: undefined,
    profilePhoto: ''
  });
  const [contactMethod, setContactMethod] = useState('email');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^(\+?33|0)?[0-9]{9,10}$/;
    return phoneRegex.test(phone.replace(/\s+/g, ''));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Vérifier la taille du fichier (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('L\'image doit faire moins de 2MB');
      return;
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const photoDataUrl = event.target?.result;
        
        // Compresser l'image si elle est trop grande
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Redimensionner l'image (max 300x300)
          const maxSize = 300;
          let { width, height } = img;
          
          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          
          // Convertir en base64 avec compression
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setFormData({ ...formData, profilePhoto: compressedDataUrl });
          setError('');
        };
        img.src = photoDataUrl;
      };
      reader.onerror = () => {
        setError('Erreur lors du chargement de la photo');
      };
      reader.readAsDataURL(file);
    } else {
      setError('Veuillez sélectionner un fichier image valide (PNG, JPG, GIF)');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    // Validation selon le type de contact choisi
    if (contactMethod === 'email') {
      if (!validateEmail(formData.email)) {
        setError('Veuillez saisir un email valide (ex: nom@example.com)');
        setLoading(false);
        return;
      }
    } else {
      if (!validatePhone(formData.phone)) {
        setError('Veuillez saisir un numéro de téléphone valide (ex: 0123456789)');
        setLoading(false);
        return;
      }
    }

    if (!formData.profilePhoto) {
      setError('Photo de profil obligatoire pour éviter les fraudes');
      setLoading(false);
      return;
    }

    try {
      await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: contactMethod === 'email' ? formData.email : undefined,
        phone: contactMethod === 'phone' ? formData.phone : undefined,
        password: formData.password,
        role: formData.role,
        businessName: formData.role === 'VENDOR' ? formData.businessName : undefined,
        wantsBoutique: formData.role === 'VENDOR' ? formData.wantsBoutique : undefined,
        profilePhoto: formData.profilePhoto
      });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message|| 'Erreur lors de l\'inscription');
      //  
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          <Typography component="h1" variant="h4" align="center" gutterBottom>
            Inscription
          </Typography>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <Stack spacing={3}>
              {/* Nom complet */}
              <TextField
                required
                fullWidth
                id="firstName"
                label="Prénom"
                name="firstName"
                autoComplete="given-name"
                autoFocus
                value={formData.firstName}
                onChange={handleChange}
              />
              <TextField
                required
                fullWidth
                id="lastName"
                label="Nom"
                name="lastName"
                autoComplete="family-name"
                value={formData.lastName}
                onChange={handleChange}
              />

              {/* Choix du type de contact */}
              <Box>
                <Typography variant="body2" gutterBottom sx={{ fontWeight: 500 }}>
                  Comment souhaitez-vous vous inscrire ?
                </Typography>
                <RadioGroup
                  row
                  value={contactMethod}
                  onChange={(e) => {
                    setContactMethod(e.target.value);
                    setFormData({ ...formData, email: '', phone: '' });
                    setError('');
                  }}
                >
                  <FormControlLabel
                    value="email"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Avec Email
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Recommandé
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="phone"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          Avec Téléphone
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Alternative
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </Box>

              {/* Champ Email ou Téléphone */}
              {contactMethod === 'email' ? (
                <TextField
                  required
                  fullWidth
                  id="email"
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="nom@example.com"
                  helperText="Utilisé pour la connexion et les notifications"
                />
              ) : (
                <TextField
                  required
                  fullWidth
                  id="phone"
                  label="Numéro de téléphone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="0123456789"
                  helperText="Format: 0123456789 (10 chiffres)"
                />
              )}

              {/* Mot de passe */}
              <TextField
                required
                fullWidth
                name="password"
                label="Mot de passe"
                type={showPassword ? 'text' : 'password'}
                id="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                InputProps={{
                  endAdornment: (
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  )
                }}
              />
              <TextField
                required
                fullWidth
                name="confirmPassword"
                label="Confirmer le mot de passe"
                type={showPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
              />

              {/* Photo de profil */}
              <Box>
                <Typography variant="body2" gutterBottom sx={{ fontWeight: 500 }}>
                  Photo de profil *
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                  {formData.profilePhoto ? (
                    <Box sx={{ position: 'relative' }}>
                      <Avatar
                        src={formData.profilePhoto}
                        sx={{ width: 64, height: 64 }}
                      />
                      <IconButton
                        size="small"
                        onClick={() => setFormData({ ...formData, profilePhoto: '' })}
                        sx={{
                          position: 'absolute',
                          top: -8,
                          right: -8,
                          bgcolor: 'error.main',
                          color: 'white',
                          '&:hover': { bgcolor: 'error.dark' }
                        }}
                      >
                        <Close fontSize="small" />
                      </IconButton>
                    </Box>
                  ) : (
                    <Avatar sx={{ width: 64, height: 64, bgcolor: 'grey.300' }}>
                      <Person />
                    </Avatar>
                  )}
                  <Box sx={{ flexGrow: 1 }}>
                    <input
                      accept="image/*"
                      style={{ display: 'none' }}
                      id="photo-upload"
                      type="file"
                      onChange={handlePhotoUpload}
                    />
                    <label htmlFor="photo-upload">
                      <Button
                        variant="outlined"
                        component="span"
                        startIcon={<Upload />}
                        sx={{ textTransform: 'none' }}
                      >
                        Ajouter une photo
                      </Button>
                    </label>
                    <Typography variant="caption" display="block" color="error">
                      * Photo de profil obligatoire pour éviter les fraudes
                    </Typography>
                    <Typography variant="caption" display="block" color="text.secondary">
                      Taille maximale : 2MB. L'image sera automatiquement redimensionnée.
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              {/* Type de compte */}
              <FormControl fullWidth>
                <InputLabel>Type de compte</InputLabel>
                <Select
                  value={formData.role}
                  label="Type de compte"
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <MenuItem value="CUSTOMER">Acheteur</MenuItem>
                  <MenuItem value="VENDOR">Vendeur</MenuItem>
                </Select>
              </FormControl>

              {/* Options pour vendeur */}
              {formData.role === 'VENDOR' && (
                <>
                  <Box>
                    <Typography variant="body2" gutterBottom sx={{ fontWeight: 500 }}>
                      Souhaitez-vous créer une boutique ?
                    </Typography>
                    <RadioGroup
                      value={formData.wantsBoutique}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        wantsBoutique: e.target.value === 'true',
                        businessName: e.target.value === 'false' ? '' : formData.businessName
                      })}
                    >
                      <FormControlLabel
                        value={true}
                        control={<Radio />}
                        label="Oui, je veux créer une boutique"
                      />
                      <FormControlLabel
                        value={false}
                        control={<Radio />}
                        label="Non, juste vendre sans boutique"
                      />
                    </RadioGroup>
                  </Box>

                  {formData.wantsBoutique === true && (
                    <TextField
                      required
                      fullWidth
                      name="businessName"
                      label="Nom de la boutique"
                      value={formData.businessName}
                      onChange={handleChange}
                      placeholder="Ex: Boutique Artisanale"
                      helperText="💡 Ce nom sera utilisé pour créer votre boutique sur la plateforme"
                    />
                  )}

                  {formData.wantsBoutique === false && (
                    <Box sx={{ bgcolor: 'info.light', p: 2, borderRadius: 1 }}>
                      <Typography variant="body2" color="info.dark">
                        ℹ️ <strong>Mode vendeur simple :</strong> Vous pourrez vendre vos produits sans avoir de boutique dédiée. 
                        Vous pourrez toujours créer une boutique plus tard depuis votre dashboard.
                      </Typography>
                    </Box>
                  )}
                </>
              )}


              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={
                  loading || 
                  !formData.profilePhoto || 
                  (formData.role === 'VENDOR' && formData.wantsBoutique === undefined) || 
                  (formData.role === 'VENDOR' && formData.wantsBoutique === true && !formData.businessName) ||
                  (contactMethod === 'email' && !formData.email) ||
                  (contactMethod === 'phone' && !formData.phone)
                }
                sx={{ mt: 2 }}
              >
                {loading ? 'Inscription...' : 'S\'inscrire'}
              </Button>

              <Box textAlign="center">
                <Link component={RouterLink} to="/login" variant="body2">
                  Déjà un compte ? Connectez-vous
                </Link>
              </Box>
            </Stack>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register;
