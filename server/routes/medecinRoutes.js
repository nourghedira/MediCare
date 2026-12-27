
import express from 'express';

import {
    creerMedecin,
    obtenirMedecins,
    obtenirMedecin,
    modifierMedecin,
    supprimerMedecin
} from '../controllers/medecinController.js';

import {
    protect,
    adminOnly,
    authorize
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, authorize('admin', 'user'), obtenirMedecins);
router.get('/:id', protect, authorize('admin', 'user'), obtenirMedecin);

router.post('/', protect, adminOnly, creerMedecin);
router.put('/:id', protect, adminOnly, modifierMedecin);
router.delete('/:id', protect, adminOnly, supprimerMedecin);

export default router;
