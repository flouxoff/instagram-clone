# 📸 Instagram Clone

Un clone complet et fonctionnel d'Instagram développé avec les meilleures technologies modernes.

## 🚀 Fonctionnalités

### Authentification

- ✅ Inscription avec email/mot de passe
- ✅ Connexion/Déconnexion sécurisée
- ✅ JWT Authentication
- ✅ Protection des routes

### Publications (Posts)

- ✅ Créer une publication (photo)
- ✅ Like/Unlike posts
- ✅ Commenter les posts
- ✅ Répondre aux commentaires
- ✅ Enregistrer (bookmark) posts
- ✅ Partager posts
- ✅ Fil d'actualité personnalisé

### Stories

- ✅ Créer une story (photo/vidéo 24h)
- ✅ Voir les stories
- ✅ Stories en direct

### Messages Privés (DM)

- ✅ Liste de conversations
- ✅ Envoyer/Récevoir messages
- ✅ Messages texte
- ✅ Indicateur de lecture
- ✅ Statut "en ligne"
- ✅ Temps réel avec Socket.io

### Profil Utilisateur

- ✅ Profil utilisateur complet
- ✅ Modifier profil
- ✅ Suivre/Ne plus suivre utilisateurs
- ✅ Suggestions d'utilisateurs
- ✅ Highlights (stories archivées)

### Fonctionnalités Sociales

- ✅ Notifications
- ✅ Hashtags
- ✅ Explore (découvrir du contenu)

## 🛠️ Technologies

### Backend

- **Runtime**: Node.js
- **Framework**: Express.js
- **Base de données**: MongoDB avec Mongoose
- **Authentification**: JWT + bcrypt
- **Upload fichiers**: Multer + Cloudinary
- **Temps réel**: Socket.io
- **Validation**: express-validator

### Frontend

- **Framework**: React 18
- **Language**: JavaScript (ES6+)
- **Styling**: CSS Modules + SASS
- **State Management**: React Context + Hooks
- **Routing**: React Router v6
- **HTTP Client**: Axios

## 📁 Structure du Projet

```
instagram-clone/
├── backend/                    # Serveur Node.js
│   ├── src/
│   │   ├── config/            # Configuration (DB, Cloudinary)
│   │   ├── controllers/       # Contrôleurs (auth, user, post, etc.)
│   │   ├── middleware/        # Middleware d'authentification
│   │   ├── models/           # Modèles MongoDB (User, Post, Story, etc.)
│   │   ├── routes/           # Routes API
│   │   ├── socket/           # WebSocket pour messaging
│   │   └── server.js         # Point d'entrée
│   ├── package.json
│   └── .env.example
├── frontend/                  # Application React
│   ├── public/
│   ├── src/
│   │   ├── components/       # Composants réutilisables
│   │   ├── context/          # Context API (AuthContext)
│   │   ├── pages/            # Pages (Home, Login, Register, Profile, Messages)
│   │   ├── services/         # API calls
│   │   ├── styles/           # Styles CSS
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## 🚀 Installation

### Prérequis

- Node.js 18+
- MongoDB
- Git

### Backend

```bash
# Naviguer vers le dossier backend
cd instagram-clone/backend

# Installer les dépendances
npm install

# Créer le fichier .env
cp .env.example .env

# Éditer le fichier .env avec vos配置
# - MONGODB_URI: votre connexion MongoDB
# - JWT_SECRET: votre secret JWT
# - CLOUDINARY_*: vos clés Cloudinary (optionnel pour les médias)

# Démarrer le serveur
npm run dev
```

Le serveur backend sera accessible sur `http://localhost:5000`

### Frontend

```bash
# Naviguer vers le dossier frontend
cd instagram-clone/frontend

# Installer les dépendances
npm install

# Démarrer l'application
npm start
```

L'application frontend sera accessible sur `http://localhost:3000`

## 🔧 Variables d'Environnement

### Backend (.env)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/instagram-clone
JWT_SECRET=votre_secret_jwt_super_long_et_securise
JWT_EXPIRE=30d
CLOUDINARY_CLOUD_NAME=votre_cloud_name
CLOUDINARY_API_KEY=votre_api_key
CLOUDINARY_API_SECRET=votre_api_secret
FRONTEND_URL=http://localhost:3000
```

## 📚 API Endpoints

### Authentification

- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/logout` - Déconnexion
- `GET /api/auth/me` - Profil actuel

### Utilisateurs

- `GET /api/users/profile/:username` - Profil utilisateur
- `PUT /api/users/profile` - Modifier profil
- `GET /api/users/suggestions` - Suggestions
- `POST /api/users/follow/:userId` - Suivre un utilisateur
- `POST /api/users/unfollow/:userId` - Ne plus suivre

### Publications

- `GET /api/posts` - Fil d'actualité
- `POST /api/posts` - Créer une publication
- `GET /api/posts/:id` - Une publication
- `DELETE /api/posts/:id` - Supprimer
- `POST /api/posts/:id/like` - Liker
- `DELETE /api/posts/:id/like` - Unliker
- `POST /api/posts/:id/comment` - Commenter
- `POST /api/posts/:id/save` - Enregistrer

### Stories

- `GET /api/stories` - Stories des utilisateurs suivis
- `POST /api/stories` - Créer une story
- `GET /api/stories/user/:userId` - Stories d'un utilisateur

### Messages

- `GET /api/messages/conversations` - Conversations
- `GET /api/messages/:conversationId` - Messages d'une conversation
- `POST /api/messages` - Envoyer un message

## 🎨 Aperçu

### Pages

1. **Login** - Page de connexion
2. **Register** - Page d'inscription
3. **Home** - Fil d'actualité avec stories
4. **Profile** - Profil utilisateur avec publications
5. **Messages** - Messages privés
6. **Explore** - Découvrir du contenu

### Design

- ✅ Design Responsive (Mobile/Desktop)
- ✅ Mode sombre/clair
- ✅ Animations fluides
- ✅ Interface moderne

## 🔐 Sécurité

- ✅ Hachage des mots de passe avec bcrypt
- ✅ Tokens JWT sécurisés
- ✅ Validation des entrées
- ✅ Protection CORS
- ✅ Rate limiting (à configurer)

## 📱 Responsive Design

- **Desktop**: Layout complet avec sidebar
- **Tablets**: Layout adapté
- **Mobile**: Navigation inférieure, interface tactile

## 🤝 Contribution

Les contributions sont les bienvenues! N'hésitez pas à :

- Signaler des bugs
- Proposer des fonctionnalités
- Améliorer la documentation

## 📄 Licence

Ce projet est à des fins éducatives.

---

Développé avec ❤️ par FLOUX(Soane)
