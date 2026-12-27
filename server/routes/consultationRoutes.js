
import express from 'express';

import {
    creerConsultation,
    obtenirConsultations,
    obtenirConsultation,
    obtenirConsultationRendezVous,
    obtenirMesConsultations,
    modifierConsultation,
    supprimerConsultation
} from '../controllers/consultationController.js';

import {
    protect,
    adminOnly,
    authorize
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Consultations du patient connecté
router.get(
    '/mes-consultations',
    protect,
    authorize('user'),
    obtenirMesConsultations
);

// Consultation liée à un rendez-vous
router.get(
    '/rendez-vous/:rendezVousId',
    protect,
    authorize('admin', 'user'),
    obtenirConsultationRendezVous
);

// Gestion des consultations par Admin
router.post('/', protect, adminOnly, creerConsultation);
router.get('/', protect, adminOnly, obtenirConsultations);
router.get('/:id', protect, adminOnly, obtenirConsultation);
router.put('/:id', protect, adminOnly, modifierConsultation);
router.delete('/:id', protect, adminOnly, supprimerConsultation);

export default router;
