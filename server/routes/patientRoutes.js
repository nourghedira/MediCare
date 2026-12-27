
import express from 'express';

import {
    obtenirPatients,
    obtenirPatient,
    modifierPatient,
    supprimerPatient,
    obtenirMonProfil,
    modifierMonProfil
} from '../controllers/patientController.js';

import {
    protect,
    adminOnly,
    authorize
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Patient connecté
router.get('/me', protect, authorize('user'), obtenirMonProfil);
router.put('/me', protect, authorize('user'), modifierMonProfil);

// Administration
router.get('/', protect, adminOnly, obtenirPatients);
router.get('/:id', protect, adminOnly, obtenirPatient);
router.put('/:id', protect, adminOnly, modifierPatient);
router.delete('/:id', protect, adminOnly, supprimerPatient);

export default router;
