
# MediCare – Medical Clinic Management System

## 1. Présentation du projet

MediCare est une application web de gestion d'un cabinet médical développée avec la stack MERN (MongoDB, Express.js, React.js et Node.js).

Elle permet de faciliter la gestion des patients, des médecins, des rendez-vous et des consultations à travers deux espaces distincts : Administrateur et Patient.

## 2. Application déployée

L'application est accessible en ligne grâce aux plateformes suivantes :

- **Frontend :** Vercel
- **Backend :** Render
- **Base de données :** MongoDB Atlas

**URL du frontend :**
https://medicare-frontend-jet.vercel.app

**URL du backend :**
https://medicare-api-wyrc.onrender.com

**API de test :**
https://medicare-api-wyrc.onrender.com/api/test

## 3. Fonctionnalités principales

### Administrateur

- Tableau de bord avec statistiques.
- Gestion des patients (CRUD).
- Gestion des médecins (CRUD).
- Gestion des rendez-vous.
- Confirmation et annulation des rendez-vous.
- Gestion des consultations.
- Consultation des informations et historiques.

### Patient

- Inscription et connexion.
- Consultation et recherche des médecins.
- Prise de rendez-vous.
- Modification et annulation de rendez-vous.
- Consultation de l'historique des consultations.
- Gestion du profil personnel.

## 4. Technologies utilisées

### Frontend

- React.js
- Vite
- React Router
- Redux Toolkit
- Axios
- CSS

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Déploiement

- Vercel : hébergement du frontend.
- Render : hébergement du backend.
- MongoDB Atlas : hébergement de la base de données.

## 5. Architecture du projet

```text
MediCare/
│
├── client/
│   ├── .env.development
│   ├── .env.production
│   └── src/
│       ├── components/
│       ├── pages/
│       │   ├── admin/
│       │   ├── auth/
│       │   └── patient/
│       ├── services/
│       ├── store/
│       └── styles/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── seedAdmin.js
│
├── .gitignore
└── README.md
```

## 6. Modèles MongoDB et relations

L'application utilise cinq modèles Mongoose distincts :

1. **Utilisateur** : gestion des informations d'authentification et des rôles.
2. **Patient** : informations personnelles et médicales du patient.
3. **Medecin** : informations et spécialités des médecins.
4. **RendezVous** : gestion des rendez-vous entre patients et médecins.
5. **Consultation** : gestion des consultations et des ordonnances.

### Relations entre les modèles

L'application repose sur les relations suivantes :

- **Utilisateur – Patient (One-to-One)** : chaque patient est associé à un compte utilisateur unique.
- **Patient – Medecin (Many-to-Many)** : un patient peut être suivi par plusieurs médecins et un médecin peut suivre plusieurs patients.
- **Patient – RendezVous (One-to-Many)** : un patient peut avoir plusieurs rendez-vous.
- **Medecin – RendezVous (One-to-Many)** : un médecin peut gérer plusieurs rendez-vous.
- **RendezVous – Consultation (One-to-One)** : chaque consultation est associée à un rendez-vous unique.

Les relations entre documents sont gérées à l'aide de références ObjectId et de la propriété `ref` de Mongoose. La méthode `populate()` est utilisée dans les contrôleurs pour récupérer les documents associés.

## 7. Installation et lancement local

### Prérequis

- Node.js
- npm
- Un compte MongoDB Atlas

### 7.1. Cloner le projet

```bash
git clone https://github.com/nourghedira/MediCare.git
cd MediCare
```

### 7.2. Configuration du Backend

Accéder au dossier serveur :

```bash
cd server
npm install
```

Créer un fichier `.env` dans le dossier `server/` :

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Lancer le backend en mode développement :

```bash
npm run dev
```

Le backend sera accessible localement à l'adresse :

`http://localhost:5000`

### 7.3. Configuration du Frontend

Dans un autre terminal, accéder au dossier frontend :

```bash
cd client
npm install
```

Créer les fichiers d'environnement suivants :

**.env.development**

```env
VITE_API_URL=http://localhost:5000/api
```

**.env.production**

```env
VITE_API_URL=https://medicare-api-wyrc.onrender.com/api
```

Lancer le frontend :

```bash
npm run dev
```

Le frontend sera accessible localement à l'adresse :

`http://localhost:5173`

## 8. Sécurité et authentification

- Authentification avec JSON Web Token (JWT).
- Hachage des mots de passe avec bcryptjs.
- Protection des routes privées par middleware.
- Gestion des rôles Administrateur et Patient.
- Intercepteur Axios pour l'ajout automatique du JWT aux requêtes.
- Intercepteur Axios pour la gestion centralisée des erreurs d'authentification.
- Gestion de session avec Redux et localStorage.
- Variables sensibles stockées dans des fichiers d'environnement.
- Fichiers `.env` exclus du dépôt Git grâce au `.gitignore`.

## 9. Déploiement Cloud

L'application est déployée et accessible en ligne.

### Frontend – Vercel

https://medicare-frontend-jet.vercel.app

### Backend – Render

https://medicare-api-wyrc.onrender.com

### Base de données – MongoDB Atlas

La base de données est hébergée sur MongoDB Atlas et connectée au backend déployé sur Render.

Les variables d'environnement sont configurées directement sur les plateformes d'hébergement afin de protéger les informations sensibles.

## 10. Auteur

Projet académique réalisé dans le cadre du cours MERN Stack – École Polytechnique de Sousse, année universitaire 2025–2026.
