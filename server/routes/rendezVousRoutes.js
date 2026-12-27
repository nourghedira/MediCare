
import express from 'express';

import {
    creerRendezVous,
    obtenirRendezVous,
    mesRendezVous,
    obtenirRendezVousPatient,
    modifierRendezVous,
    modifierStatutRendezVous,
    supprimerRendezVous,
    modifierMonRendezVous,
    annulerMonRendezVous
} from '../controllers/rendezVousController.js';

import {
    protect,
    adminOnly,
    authorize
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Patient
router.post('/', protect, authorize('user'), creerRendezVous);
router.get('/mes-rendez-vous', protect, authorize('user'), mesRendezVous);
router.put('/mes-rendez-vous/:id', protect, authorize('user'), modifierMonRendezVous);
router.patch('/mes-rendez-vous/:id/annuler', protect, authorize('user'), annulerMonRendezVous);

// Admin
router.get('/', protect, adminOnly, obtenirRendezVous);
router.get('/patient/:patientId', protect, adminOnly, obtenirRendezVousPatient);
router.put('/:id', protect, adminOnly, modifierRendezVous);
router.patch('/:id/statut', protect, adminOnly, modifierStatutRendezVous);
router.delete('/:id', protect, adminOnly, supprimerRendezVous);

export default router;
