import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Stack,
  TextField,
  Button,
  Avatar,
  Chip,
  Alert,
  Divider
} from '@mui/material';
import {
  Email,
  Phone,
  LocationOn,
  Schedule,
  Support,
  HeadsetMic,
  Chat,
  Send,
  CheckCircle
} from '@mui/icons-material';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    category: 'general'
  });
  const [submitted, setSubmitted] = useState(false);

  const contactMethods = [
    {
      title: 'Support Client',
      description: 'Notre équipe est là pour vous aider',
      icon: <Support sx={{ fontSize: 40, color: 'primary.main' }} />,
      contact: 'support@shopease.fr',
      availability: '24h/24, 7j/7',
      color: '#e3f2fd'
    },
    {
      title: 'Ventes',
      description: 'Questions sur nos produits et services',
      icon: <HeadsetMic sx={{ fontSize: 40, color: 'success.main' }} />,
      contact: 'ventes@shopease.fr',
      availability: 'Lun-Ven: 9h-18h',
      color: '#e8f5e8'
    },
    {
      title: 'Chat en Direct',
      description: 'Réponse immédiate via notre chat',
      icon: <Chat sx={{ fontSize: 40, color: 'warning.main' }} />,
      contact: 'Chat disponible',
      availability: '24h/24',
      color: '#fff3e0'
    }
  ];

  const offices = [
    {
      city: 'Paris',
      address: '123 Avenue des Champs-Élysées, 75008 Paris',
      phone: '+33 1 23 45 67 89',
      email: 'paris@shopease.fr',
      schedule: 'Lun-Ven: 9h-19h, Sam: 10h-18h'
    },
    {
      city: 'Lyon',
      address: '456 Rue de la République, 69002 Lyon',
      phone: '+33 4 12 34 56 78',
      email: 'lyon@shopease.fr',
      schedule: 'Lun-Ven: 9h-18h, Sam: 10h-17h'
    },
    {
      city: 'Marseille',
      address: '789 Boulevard du Vieux-Port, 13001 Marseille',
      phone: '+33 4 91 23 45 67',
      email: 'marseille@shopease.fr',
      schedule: 'Lun-Ven: 9h-18h'
    }
  ];

  const faqs = [
    {
      question: 'Comment puis-je suivre ma commande ?',
      answer: 'Vous pouvez suivre votre commande en temps réel depuis votre espace client ou en utilisant le numéro de suivi envoyé par email.'
    },
    {
      question: 'Quels sont les délais de livraison ?',
      answer: 'La livraison standard est de 3-5 jours ouvrés. La livraison express (24h) est disponible pour 9.90€.'
    },
    {
      question: 'Puis-je retourner un produit ?',
      answer: 'Oui, vous avez 30 jours pour retourner un produit non utilisé dans son emballage d\'origine.'
    },
    {
      question: 'Comment contacter le service client ?',
      answer: 'Vous pouvez nous contacter par téléphone, email, chat en direct ou via notre formulaire de contact.'
    }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Ici on enverrait le formulaire
    console.log('Form submitted:', formData);
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 8 }}>
        <Typography variant="h2" gutterBottom sx={{ fontWeight: 700 }}>
          Contactez-nous
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Notre équipe est là pour vous accompagner. N'hésitez pas à nous contacter pour toute question.
        </Typography>
      </Box>

      {/* Contact Methods */}
      <Grid container spacing={4} sx={{ mb: 8 }}>
        {contactMethods.map((method, index) => (
          <Grid item xs={12} md={4} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                textAlign: 'center',
                p: 3,
                background: method.color,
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
                  width: 80,
                  height: 80,
                  mx: 'auto',
                  mb: 2,
                  bgcolor: 'white',
                  boxShadow: 2
                }}
              >
                {method.icon}
              </Avatar>
              <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 600 }}>
                {method.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                {method.description}
              </Typography>
              <Typography variant="h6" color="primary.main" gutterBottom>
                {method.contact}
              </Typography>
              <Chip 
                label={method.availability} 
                color="primary" 
                variant="outlined"
                size="small"
              />
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={6}>
        {/* Contact Form */}
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 4 }}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
              Envoyez-nous un message
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Remplissez le formulaire ci-dessous et nous vous répondrons dans les plus brefs délais.
            </Typography>

            {submitted && (
              <Alert severity="success" sx={{ mb: 3 }}>
                <CheckCircle sx={{ mr: 1 }} />
                Votre message a été envoyé avec succès !
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    label="Nom complet"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    required
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label="Sujet"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label="Catégorie"
                    name="category"
                    select
                    value={formData.category}
                    onChange={handleChange}
                    SelectProps={{ native: true }}
                  >
                    <option value="general">Question générale</option>
                    <option value="order">Commande</option>
                    <option value="return">Retour</option>
                    <option value="technical">Support technique</option>
                    <option value="partnership">Partenariat</option>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    multiline
                    rows={6}
                    label="Message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Décrivez votre demande en détail..."
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<Send />}
                    sx={{ minWidth: 200 }}
                  >
                    Envoyer le message
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Card>
        </Grid>

        {/* Contact Info */}
        <Grid item xs={12} md={4}>
          <Stack spacing={4}>
            {/* Quick Contact */}
            <Card sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Informations de contact
              </Typography>
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Email sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body1">
                      contact@shopease.fr
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Phone sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Téléphone
                    </Typography>
                    <Typography variant="body1">
                      +33 1 23 45 67 89
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocationOn sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Adresse
                    </Typography>
                    <Typography variant="body1">
                      123 Avenue des Champs-Élysées<br />
                      75008 Paris, France
                    </Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Schedule sx={{ mr: 2, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Horaires
                    </Typography>
                    <Typography variant="body1">
                      Lun-Ven: 9h-19h<br />
                      Sam: 10h-18h
                    </Typography>
                  </Box>
                </Box>
              </Stack>
            </Card>

            {/* Offices */}
            <Card sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Nos bureaux
              </Typography>
              <Stack spacing={3}>
                {offices.map((office, index) => (
                  <Box key={index}>
                    <Typography variant="h6" gutterBottom>
                      {office.city}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {office.address}
                    </Typography>
                    <Typography variant="body2">
                      📞 {office.phone}
                    </Typography>
                    <Typography variant="body2">
                      ✉️ {office.email}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      🕒 {office.schedule}
                    </Typography>
                    {index < offices.length - 1 && <Divider sx={{ mt: 2 }} />}
                  </Box>
                ))}
              </Stack>
            </Card>

            {/* FAQ */}
            <Card sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                Questions fréquentes
              </Typography>
              <Stack spacing={2}>
                {faqs.map((faq, index) => (
                  <Box key={index}>
                    <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                      {faq.question}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {faq.answer}
                    </Typography>
                    {index < faqs.length - 1 && <Divider sx={{ mt: 2 }} />}
                  </Box>
                ))}
              </Stack>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Contact;
