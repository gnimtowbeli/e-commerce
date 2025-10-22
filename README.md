# E-Commerce Project

Un projet e-commerce complet avec React frontend et Express backend utilisant PostgreSQL et Prisma.

## Structure du projet

```
ecommerce-project/
├── backend/          # API Express avec Prisma
├── frontend/        # Application React
└── README.md
```

## Technologies utilisées

### Backend
- Node.js & Express
- PostgreSQL
- Prisma ORM
- JWT pour l'authentification
- bcryptjs pour le hachage des mots de passe

### Frontend
- React
- Material-UI
- React Router
- Axios pour les appels API

## Installation et démarrage

### Backend

1. Naviguer vers le dossier backend :
```bash
cd backend
```

2. Installer les dépendances :
```bash
npm install
```

3. Configurer la base de données :
   - Modifier le fichier `.env` avec vos informations de base de données
   - Générer le client Prisma :
   ```bash
   npm run db:generate
   ```

4. Créer la base de données :
```bash
npm run db:push
```

5. Démarrer le serveur :
```bash
npm run dev
```

Le serveur sera disponible sur http://localhost:5000

### Frontend

1. Naviguer vers le dossier frontend :
```bash
cd frontend
```

2. Installer les dépendances :
```bash
npm install
```

3. Démarrer l'application :
```bash
npm start
```

L'application sera disponible sur http://localhost:3000

## Fonctionnalités

- ✅ Authentification (inscription/connexion)
- ✅ Gestion des produits
- ✅ Gestion des catégories
- ✅ Panier d'achat
- ✅ Commandes
- ✅ Profil utilisateur
- ✅ Interface responsive avec Material-UI

## API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion

### Produits
- `GET /api/products` - Liste des produits
- `GET /api/products/:id` - Détails d'un produit
- `POST /api/products` - Créer un produit (Admin)
- `PUT /api/products/:id` - Modifier un produit (Admin)
- `DELETE /api/products/:id` - Supprimer un produit (Admin)

### Catégories
- `GET /api/categories` - Liste des catégories
- `GET /api/categories/:id` - Détails d'une catégorie
- `POST /api/categories` - Créer une catégorie (Admin)
- `PUT /api/categories/:id` - Modifier une catégorie (Admin)
- `DELETE /api/categories/:id` - Supprimer une catégorie (Admin)

### Panier
- `GET /api/cart/:userId` - Récupérer le panier
- `POST /api/cart/:userId/items` - Ajouter au panier
- `PUT /api/cart/items/:itemId` - Modifier la quantité
- `DELETE /api/cart/items/:itemId` - Supprimer du panier

### Commandes
- `GET /api/orders` - Liste des commandes
- `GET /api/orders/:id` - Détails d'une commande
- `POST /api/orders` - Créer une commande

## Base de données

Le schéma Prisma inclut les modèles suivants :
- User (utilisateurs)
- Product (produits)
- Category (catégories)
- Order (commandes)
- OrderItem (articles de commande)
- Cart (panier)
- CartItem (articles du panier)
- Review (avis)

## Prochaines étapes

- [ ] Ajouter la gestion des images
- [ ] Implémenter les avis et notes
- [ ] Ajouter la recherche avancée
- [ ] Implémenter les notifications
- [ ] Ajouter les tests
- [ ] Déploiement
