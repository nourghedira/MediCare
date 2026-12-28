
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import connecterDB from './config/db.js';

// Importation des routes
import authRoutes from './routes/authRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import medecinRoutes from './routes/medecinRoutes.js';
import rendezVousRoutes from './routes/rendezVousRoutes.js';
import consultationRoutes from './routes/consultationRoutes.js';
import statistiqueRoutes from './routes/statistiqueRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors({
    origin: [
        'http://localhost:5173',
        process.env.CLIENT_URL
    ].filter(Boolean)
}));

app.use(express.json());

// Route de test
app.get('/api/test', (req, res) => {
    res.status(200).json({
        message: 'Serveur MediCare fonctionne correctement.'
    });
});

// Routes de l'application
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/medecins', medecinRoutes);
app.use('/api/rendez-vous', rendezVousRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/statistiques', statistiqueRoutes);

// Connexion à MongoDB puis démarrage du serveur
connecterDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Serveur MediCare actif sur le port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Erreur de connexion à MongoDB :', error);
        process.exit(1);
    });
