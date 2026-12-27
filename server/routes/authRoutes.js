
import express from 'express';

import {
    register,
    login
} from '../controllers/authController.js';

const router = express.Router();

// Inscription d'un patient
router.post('/register', register);

// Connexion
router.post('/login', login);

export default router;
