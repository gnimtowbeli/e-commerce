import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Stack,
  Button,
  Chip,
  Avatar,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Star,
  Diamond,
  LocalShipping,
  Security,
  Support,
  Discount,
  EmojiEvents,
  CheckCircle,
  FlashOn,
  Verified
} from '@mui/icons-material';

const VIP = () => {
  const [isVipMember, setIsVipMember] = useState(false);

  const vipBenefits = [
    {
      title: 'Livraison Prioritaire',
      description: 'Livraison express gratuite en 24h',
      icon: <LocalShipping sx={{ fontSize: 30, color: 'primary.main' }} />,
      color: '#e3f2fd'
    },
    {
      title: 'Support Dédié',
      description: 'Ligne téléphonique VIP avec support prioritaire',
      icon: <Support sx={{ fontSize: 30, color: 'success.main' }} />,
      color: '#e8f5e8'
    },
    {
      title: 'Réductions Exclusives',
      description: 'Jusqu\'à 30% de réduction sur tous les produits',
      icon: <Discount sx={{ fontSize: 30, color: 'warning.main' }} />,
      color: '#fff3e0'
    },
    {
      title: 'Accès Anticipé',
      description: 'Accès 48h avant tout le monde aux nouveautés',
      icon: <FlashOn sx={{ fontSize: 30, color: 'secondary.main' }} />,
      color: '#fce4ec'
    },
    {
      title: 'Retours Étendus',
      description: 'Droit de retour jusqu\'à 60 jours',
      icon: <Security sx={{ fontSize: 30, color: 'info.main' }} />,
      color: '#e0f2f1'
    },
    {
      title: 'Produits Exclusifs',
      description: 'Accès à des produits limités et collections VIP',
      icon: <EmojiEvents sx={{ fontSize: 30, color: 'error.main' }} />,
      color: '#ffebee'
    }
  ];

  const vipTiers = [
    {
      name: 'VIP Silver',
      price: '29€',
      period: '/mois',
      color: '#c0c0c0',
      benefits: [
        'Livraison gratuite',
        'Support prioritaire',
        '5% de réduction',
        'Accès anticipé'
      ],
      popular: false
    },
    {
      name: 'VIP Gold',
      price: '49€',
      period: '/mois',
      color: '#ffd700',
      benefits: [
        'Livraison express gratuite',
        'Support dédié 24/7',
        '15% de réduction',
        'Accès anticipé +48h',
        'Retours étendus'
      ],
      popular: true
    },
    {
      name: 'VIP Diamond',
      price: '99€',
      period: '/mois',
      color: '#b9f2ff',
      benefits: [
        'Livraison express gratuite',
        'Concierge personnel',
        '30% de réduction',
        'Accès anticipé +72h',
        'Retours illimités',
        'Produits exclusifs'
      ],
      popular: false
    }
  ];

  const testimonials = [
    {
      name: 'Sarah M.',
      tier: 'VIP Gold',
      comment: 'Le service VIP a transformé mon expérience d\'achat. Livraison ultra-rapide et support exceptionnel !',
      rating: 5,
      avatar: 'SM'
    },
    {
      name: 'Pierre L.',
      tier: 'VIP Diamond',
      comment: 'Accès aux produits exclusifs et réductions incroyables. Je recommande vivement !',
      rating: 5,
      avatar: 'PL'
    },
    {
      name: 'Marie K.',
      tier: 'VIP Silver',
      comment: 'Parfait pour commencer. Les avantages sont immédiatement visibles.',
      rating: 5,
      avatar: 'MK'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 8 }}>
        <Stack direction="row" justifyContent="center" alignItems="center" spacing={2} sx={{ mb: 3 }}>
          <Diamond sx={{ fontSize: 40, color: 'primary.main' }} />
          <Typography variant="h2" sx={{ fontWeight: 700 }}>
            Programme VIP
          </Typography>
        </Stack>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Rejoignez notre programme VIP et profitez d'avantages exclusifs, de réductions spéciales et d'un service premium
        </Typography>
      </Box>

      {/* VIP Status Toggle */}
      <Card sx={{ p: 3, mb: 6, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Statut VIP Actuel
        </Typography>
        <FormControlLabel
          control={
            <Switch
              checked={isVipMember}
              onChange={(e) => setIsVipMember(e.target.checked)}
              color="primary"
            />
          }
          label={isVipMember ? "Membre VIP Actif" : "Devenir Membre VIP"}
        />
        {isVipMember && (
          <Box sx={{ mt: 2 }}>
            <Chip 
              icon={<Verified />} 
              label="VIP Gold - Actif" 
              color="success" 
              sx={{ fontSize: '1rem', py: 2 }}
            />
          </Box>
        )}
      </Card>

      {/* Benefits Section */}
      <Box sx={{ mb: 8 }}>
        <Typography variant="h3" textAlign="center" gutterBottom sx={{ fontWeight: 700 }}>
          Avantages VIP
        </Typography>
        <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          Découvrez tous les privilèges réservés à nos membres VIP
        </Typography>
        
        <Grid container spacing={4}>
          {vipBenefits.map((benefit, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card 
                sx={{ 
                  height: '100%',
                  textAlign: 'center',
                  p: 3,
                  background: benefit.color,
                  border: 'none',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <Avatar
                  sx={{
                    width: 60,
                    height: 60,
                    mx: 'auto',
                    mb: 2,
                    bgcolor: 'white',
                    boxShadow: 2
                  }}
                >
                  {benefit.icon}
                </Avatar>
                <Typography variant="h6" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                  {benefit.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {benefit.description}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Pricing Tiers */}
      <Box sx={{ mb: 8 }}>
        <Typography variant="h3" textAlign="center" gutterBottom sx={{ fontWeight: 700 }}>
          Choisissez votre niveau VIP
        </Typography>
        <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          Trois niveaux pour s'adapter à tous les besoins
        </Typography>
        
        <Grid container spacing={4}>
          {vipTiers.map((tier, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card 
                sx={{ 
                  height: '100%',
                  position: 'relative',
                  border: tier.popular ? '2px solid' : '1px solid',
                  borderColor: tier.popular ? 'primary.main' : 'divider',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 6
                  }
                }}
              >
                {tier.popular && (
                  <Chip 
                    label="Populaire" 
                    color="primary" 
                    sx={{ 
                      position: 'absolute', 
                      top: -12, 
                      left: '50%', 
                      transform: 'translateX(-50%)',
                      zIndex: 1
                    }} 
                  />
                )}
                
                <CardContent sx={{ p: 4, textAlign: 'center' }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      mx: 'auto',
                      mb: 2,
                      bgcolor: tier.color,
                      color: 'white'
                    }}
                  >
                    <Star sx={{ fontSize: 40 }} />
                  </Avatar>
                  
                  <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
                    {tier.name}
                  </Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h2" component="span" sx={{ fontWeight: 700 }}>
                      {tier.price}
                    </Typography>
                    <Typography variant="h6" component="span" color="text.secondary">
                      {tier.period}
                    </Typography>
                  </Box>
                  
                  <List sx={{ textAlign: 'left', mb: 3 }}>
                    {tier.benefits.map((benefit, idx) => (
                      <ListItem key={idx} sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          <CheckCircle sx={{ color: 'success.main' }} />
                        </ListItemIcon>
                        <ListItemText primary={benefit} />
                      </ListItem>
                    ))}
                  </List>
                  
                  <Button
                    variant={tier.popular ? 'contained' : 'outlined'}
                    fullWidth
                    size="large"
                    sx={{ mt: 2 }}
                  >
                    {isVipMember ? 'Changer de plan' : 'Choisir ce plan'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Testimonials */}
      <Box sx={{ mb: 8 }}>
        <Typography variant="h3" textAlign="center" gutterBottom sx={{ fontWeight: 700 }}>
          Témoignages VIP
        </Typography>
        <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          Ce que disent nos membres VIP
        </Typography>
        
        <Grid container spacing={4}>
          {testimonials.map((testimonial, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ p: 3, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                    {testimonial.avatar}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      {testimonial.name}
                    </Typography>
                    <Chip label={testimonial.tier} size="small" color="primary" />
                  </Box>
                </Box>
                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} sx={{ color: '#ffc107', fontSize: 20 }} />
                  ))}
                </Stack>
                <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
                  "{testimonial.comment}"
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: 4,
          p: 6,
          textAlign: 'center',
          color: 'white'
        }}
      >
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 700 }}>
          Prêt à rejoindre le VIP ?
        </Typography>
        <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
          Commencez votre essai gratuit de 14 jours dès maintenant
        </Typography>
        <Stack direction="row" spacing={2} justifyContent="center">
          <Button
            variant="contained"
            size="large"
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              '&:hover': { bgcolor: '#f5f5f5' }
            }}
          >
            Commencer l'essai gratuit
          </Button>
          <Button
            variant="outlined"
            size="large"
            sx={{
              borderColor: 'white',
              color: 'white',
              '&:hover': { 
                borderColor: 'white',
                bgcolor: 'rgba(255,255,255,0.1)'
              }
            }}
          >
            En savoir plus
          </Button>
        </Stack>
      </Box>
    </Container>
  );
};

export default VIP;
