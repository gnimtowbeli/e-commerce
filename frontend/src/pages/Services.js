import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Stack,
  Avatar,
  Chip,
  Button
} from '@mui/material';
import {
  Support,
  LocalShipping,
  Security,
  Payment,
  HeadsetMic,
  Speed,
  Verified,
  Star
} from '@mui/icons-material';

const Services = () => {
  const services = [
    {
      title: 'Support Client 24/7',
      description: 'Notre équipe d\'experts est disponible 24h/24 et 7j/7 pour vous accompagner dans tous vos besoins.',
      icon: <Support sx={{ fontSize: 40, color: 'primary.main' }} />,
      features: ['Chat en direct', 'Téléphone', 'Email', 'FAQ complète'],
      color: '#e3f2fd'
    },
    {
      title: 'Livraison Express',
      description: 'Livraison gratuite et rapide en 24h partout en France métropolitaine.',
      icon: <LocalShipping sx={{ fontSize: 40, color: 'success.main' }} />,
      features: ['Livraison 24h', 'Suivi en temps réel', 'Gratuite dès 50€', 'Points relais'],
      color: '#e8f5e8'
    },
    {
      title: 'Paiement Sécurisé',
      description: 'Transactions 100% sécurisées avec les dernières technologies de cryptage.',
      icon: <Security sx={{ fontSize: 40, color: 'warning.main' }} />,
      features: ['SSL 256 bits', '3D Secure', 'PayPal', 'Virement bancaire'],
      color: '#fff3e0'
    },
    {
      title: 'Garantie Qualité',
      description: 'Tous nos produits sont garantis et testés par nos experts qualité.',
      icon: <Verified sx={{ fontSize: 40, color: 'secondary.main' }} />,
      features: ['Garantie 2 ans', 'Retour gratuit', 'Échange facile', 'SAV dédié'],
      color: '#fce4ec'
    },
    {
      title: 'Installation & Support',
      description: 'Nos techniciens certifiés vous accompagnent pour l\'installation et la configuration.',
      icon: <HeadsetMic sx={{ fontSize: 40, color: 'info.main' }} />,
      features: ['Installation gratuite', 'Formation incluse', 'Support technique', 'Maintenance'],
      color: '#e0f2f1'
    },
    {
      title: 'Performance Optimisée',
      description: 'Nos serveurs haute performance garantissent une expérience fluide et rapide.',
      icon: <Speed sx={{ fontSize: 40, color: 'error.main' }} />,
      features: ['CDN mondial', 'Cache intelligent', 'Monitoring 24/7', 'SLA 99.9%'],
      color: '#ffebee'
    }
  ];

  const testimonials = [
    {
      name: 'Marie Dubois',
      role: 'Directrice Marketing',
      rating: 5,
      comment: 'Service exceptionnel ! L\'équipe a été très réactive et professionnelle.',
      avatar: 'MD'
    },
    {
      name: 'Jean Martin',
      role: 'CEO TechCorp',
      rating: 5,
      comment: 'La qualité du support technique est remarquable. Je recommande vivement !',
      avatar: 'JM'
    },
    {
      name: 'Sophie Laurent',
      role: 'Responsable IT',
      rating: 5,
      comment: 'Installation parfaite et formation très complète. Merci pour ce service !',
      avatar: 'SL'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 8 }}>
        <Typography variant="h2" gutterBottom sx={{ fontWeight: 700 }}>
          Nos Services
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Nous nous engageons à vous offrir une expérience client exceptionnelle avec nos services premium
        </Typography>
      </Box>

      {/* Services Grid */}
      <Grid container spacing={4} sx={{ mb: 8 }}>
        {services.map((service, index) => (
          <Grid item xs={12} md={6} lg={4} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                textAlign: 'center',
                p: 3,
                background: service.color,
                border: 'none',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6
                }
              }}
            >
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: 'white',
                  boxShadow: 2
                }}
              >
                {service.icon}
              </Avatar>
              <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                {service.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {service.description}
              </Typography>
              <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap">
                {service.features.map((feature, idx) => (
                  <Chip 
                    key={idx}
                    label={feature} 
                    size="small" 
                    variant="outlined"
                    sx={{ mb: 1 }}
                  />
                ))}
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Testimonials */}
      <Box sx={{ mb: 8 }}>
        <Typography variant="h3" textAlign="center" gutterBottom sx={{ fontWeight: 700 }}>
          Ce que disent nos clients
        </Typography>
        <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
          Plus de 10,000 clients nous font confiance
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
                    <Typography variant="body2" color="text.secondary">
                      {testimonial.role}
                    </Typography>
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
          Prêt à découvrir nos services ?
        </Typography>
        <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
          Contactez-nous dès maintenant pour une consultation gratuite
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
            Nous contacter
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

export default Services;
