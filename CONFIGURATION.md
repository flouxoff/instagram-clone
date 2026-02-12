# 🔧 Guide de Configuration des Variables d'Environnement

Ce guide explique étape par étape comment configurer les variables d'environnement pour faire fonctionner le projet Instagram Clone.

## 📁 Fichier .env

Le fichier `.env` contient toutes les configurations sensibles de l'application. Il ne doit **jamais** être partagé ou publié sur Git.

### Étape 1 : Créer le fichier .env

Allez dans le dossier `backend` et créez le fichier `.env` :

```bash
cd instagram-clone/backend
touch .env
```

### Étape 2 : Configuration du fichier .env

Ouvrez le fichier `.env` et remplissez les valeurs :

```env
# ===========================================
# CONFIGURATION DU SERVEUR
# ===========================================

# Port du serveur (5000 par défaut)
PORT=5000

# Environnement de développement
NODE_ENV=development


# ===========================================
# BASE DE DONNÉES MONGODB
# ===========================================

# Option A : MongoDB local (déjà installé sur votre machine)
MONGODB_URI=mongodb://127.0.0.1:27017/instagram-clone

# Option B : MongoDB Atlas (cloud)
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/instagram-clone?retryWrites=true&w=majority


# ===========================================
# SÉCURITÉ JWT
# ===========================================

# Secret pour signer les tokens JWT (choisissez une chaîne longue et aléatoire)
# Générez une chaîne aléatoire de 50+ caractères
JWT_SECRET=instagram-clone-super-secret-key-2024-macbook-pro

# Durée de validité des tokens (30 jours)
JWT_EXPIRE=30d


# ===========================================
# CLOUDINARY (Upload d'images)
# ===========================================

# Créez un compte gratuit sur https://cloudinary.com

CLOUDINARY_CLOUD_NAME=votre_cloud_name
CLOUDINARY_API_KEY=votre_api_key
CLOUDINARY_API_SECRET=votre_api_secret


# ===========================================
# FRONTEND URL
# ===========================================

# URL de votre application frontend
FRONTEND_URL=http://localhost:3000
```

## 🗄️ Configuration MongoDB

### Option 1 : MongoDB Local (Recommandé pour le développement)

Si vous avez MongoDB installé localement :

1. Ouvrez un terminal et démarrez MongoDB :

```bash
# Sur macOS avec Homebrew
brew services start mongodb-community

# Sur Linux
sudo systemctl start mongod

# Sur Windows (via services.msc)
# Démarrez le service "MongoDB"
```

2. Vérifiez que MongoDB fonctionne :

```bash
mongosh
```

3. Dans `.env` :

```env
MONGODB_URI=mongodb://127.0.0.1:27017/instagram-clone
```

### Option 2 : MongoDB Atlas (Cloud)

1. Créez un compte sur [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

2. Créez un cluster gratuit :
   - Choisissez "Shared" (gratuit)
   - Sélectionnez une région proche de chez vous
   - Créez le cluster

3. Créez un utilisateur :
   - Dans "Database Access"
   - "Add New Database User"
   - Username : `admin`
   - Password : `votre_mot_de_passe`

4. Autorisez les connexions :
   - Dans "Network Access"
   - "Add IP Address"
   - Allow Access from Anywhere : `0.0.0.0/0`

5. Obtenez votre URI de connexion :
   - Dans "Clusters"
   - Cliquez sur "Connect"
   - "Connect your application"
   - Copiez l'URI

6. Dans `.env` :

```env
MONGODB_URI=mongodb+srv://admin:votre_mot_de_passe@cluster0.xxxxx.mongodb.net/instagram-clone?retryWrites=true&w=majority
```

**⚠️ Remplacez `votre_mot_de_passe` et `xxxxx` par vos valeurs réelles !**

## ☁️ Configuration Cloudinary

Cloudinary est utilisé pour héberger les images et vidéos.

### Création d'un compte Cloudinary

1. Allez sur [Cloudinary.com](https://cloudinary.com)

2. Créez un compte gratuit (click "Sign Up For Free")

3. Sélectionnez "Free" comme plan

4. Remplissez les informations demandées

### Obtenir vos clés API

1. Après connexion, allez sur votre **Dashboard**

2. Cherchez les informations suivantes :

```
Cloud Name : abcdefghi
API Key    : 123456789012345
API Secret : abcdefghijklmnopqrstuvwxyz
```

3. Copiez ces valeurs dans votre `.env` :

```env
CLOUDINARY_CLOUD_NAME=abcdefghi
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz
```

**⚠️ Ne partagez jamais votre API Secret !**

## 🔐 Génération du JWT Secret

Le JWT Secret est utilisé pour sécuriser les tokens d'authentification.

### Méthode simple (utilisez cette chaîne) :

```env
JWT_SECRET=instagram-clone-super-secret-key-2024-macbook-pro-secure
```

### Méthode sécurisée (aléatoire) :

```bash
# Sur macOS
openssl rand -base64 64

# Sur Linux
head -c 64 /dev/urandom | base64

# Utilisez le résultat dans JWT_SECRET=
```

## 🏃 Lancer le Backend

Après avoir configuré `.env` :

```bash
cd instagram-clone/backend

# Installer les dépendances (une seule fois)
npm install

# Démarrer le serveur
npm run dev
```

Si tout est correct, vous verrez :

```
✅ Server running on port 5000
✅ MongoDB Connected
```

## 🧪 Tester la Configuration

### Vérifier MongoDB

```javascript
// Créez un fichier test.js
const mongoose = require("mongoose");

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));
```

```bash
node test.js
```

### Vérifier Cloudinary

```javascript
// Créez un fichier test-cloudinary.js
const { cloudinary } = require("./src/config/cloudinary");

console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("API Key:", process.env.CLOUDINARY_API_KEY);
```

## 🚨 Problèmes Courants

### "MongoDB connection failed"

- Vérifiez que MongoDB est démarré
- Vérifiez l'URI dans `.env`
- Vérifiez le pare-feu

### "Cloudinary upload failed"

- Vérifiez vos clés API
- Vérifiez que le compte Cloudinary est actif
- Vérifiez les permissions

### "JWT error"

- Vérifiez que `JWT_SECRET` est défini
- Redémarrez le serveur après modification du `.env`

### "Port already in use"

- Changez le port dans `.env` :

```env
PORT=5001
```

## 📝 Résumé des Variables

| Variable                | Description       | Exemple                                     |
| ----------------------- | ----------------- | ------------------------------------------- |
| `PORT`                  | Port du serveur   | `5000`                                      |
| `NODE_ENV`              | Environnement     | `development`                               |
| `MONGODB_URI`           | Connexion MongoDB | `mongodb://127.0.0.1:27017/instagram-clone` |
| `JWT_SECRET`            | Clé secrète JWT   | (chaîne longue aléatoire)                   |
| `JWT_EXPIRE`            | Durée token       | `30d`                                       |
| `CLOUDINARY_CLOUD_NAME` | Nom cloud         | `xyz123`                                    |
| `CLOUDINARY_API_KEY`    | Clé API           | `123456`                                    |
| `CLOUDINARY_API_SECRET` | Secret API        | `abc...`                                    |
| `FRONTEND_URL`          | URL frontend      | `http://localhost:3000`                     |

## 🔒 Sécurité

**⚠️ IMPORTANT :**

1. **Ne jamais commiter** le fichier `.env` sur Git
2. Ajouter `.env` à `.gitignore`
3. Utiliser des mots de passe forts
4. Ne jamais partager vos clés API

```bash
# Dans .gitignore
.env
node_modules/
uploads/
```

---

Une fois la configuration terminée, lancez :

```bash
cd instagram-clone/backend && npm run dev
```

Le backend sera accessible sur `http://localhost:5000` !
