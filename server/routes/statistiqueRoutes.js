
import express from 'express';

import { obtenirStatistiques } from '../controllers/statistiqueController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, adminOnly, obtenirStatistiques);

export default router;
