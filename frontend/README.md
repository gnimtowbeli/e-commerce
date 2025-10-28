<<<<<<< HEAD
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
=======
# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
>>>>>>> c64890b (Initialize project using Create React App)
