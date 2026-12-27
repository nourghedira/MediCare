# MediCare – Medical Clinic Management System

## 1. Présentation du projet

MediCare est une application web de gestion d'un cabinet médical développée avec la stack MERN (MongoDB, Express.js, React.js et Node.js).

Elle permet de faciliter la gestion des patients, des médecins, des rendez-vous et des consultations à travers deux espaces : Administrateur et Patient.

## 2. Fonctionnalités principales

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

## 3. Technologies utilisées

**Frontend**
- React.js
- Vite
- React Router
- Redux Toolkit
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

## 4. Architecture du projet

```text
MediCare/
├── client/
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
└── .gitignore
```

## 5. Modèles MongoDB

L'application utilise cinq modèles Mongoose :

1. Utilisateur
2. Patient
3. Medecin
4. RendezVous
5. Consultation

Une relation Many-to-Many est établie entre les patients et les médecins.

## 6. Installation et lancement

### Prérequis
- Node.js
- npm
- MongoDB Atlas

### Backend

```bash
cd server
npm install
```

Configurer le fichier `.env` à partir des variables nécessaires :

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password
```

Lancer le backend :

```bash
npm run dev
```

### Frontend

Dans un autre terminal :

```bash
cd client
npm install
npm run dev
```

## 7. Sécurité

- Authentification avec JSON Web Token (JWT).
- Hachage des mots de passe avec bcryptjs.
- Protection des routes privées par middleware.
- Gestion des rôles Admin et Patient.
- Intercepteurs Axios pour la gestion des requêtes et des réponses.
- Variables sensibles stockées dans des fichiers d'environnement.

## 8. Auteur

Projet académique réalisé dans le cadre du cours MERN Stack – École Polytechnique de Sousse, année universitaire 2025–2026.
