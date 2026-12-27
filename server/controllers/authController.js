
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import Utilisateur from '../models/Utilisateur.js';
import Patient from '../models/Patient.js';

export const register = async (req, res) => {
    try {
        const {
            nom,
            email,
            motDePasse,
            dateNaissance,
            telephone,
            adresse
        } = req.body;

        if (!nom || !email || !motDePasse || !dateNaissance || !telephone) {
            return res.status(400).json({
                message: 'Veuillez remplir tous les champs obligatoires.'
            });
        }

        if (typeof motDePasse !== 'string' || motDePasse.length < 8) {
            return res.status(400).json({
                message: 'Le mot de passe doit contenir au moins 8 caractères.'
            });
        }

        const emailNormalise = email.trim().toLowerCase();

        if (await Utilisateur.findOne({ email: emailNormalise })) {
            return res.status(409).json({
                message: 'Cette adresse email est déjà utilisée.'
            });
        }

        const motDePasseHash = await bcrypt.hash(motDePasse, 10);

        const utilisateur = await Utilisateur.create({
            nom,
            email: emailNormalise,
            motDePasse: motDePasseHash,
            role: 'user'
        });

        try {
            const patient = await Patient.create({
                utilisateur: utilisateur._id,
                dateNaissance,
                telephone,
                adresse
            });

            return res.status(201).json({
                message: 'Inscription réussie.',
                utilisateur: {
                    id: utilisateur._id,
                    nom: utilisateur.nom,
                    email: utilisateur.email,
                    role: utilisateur.role
                },
                patient
            });

        } catch (error) {
            await Utilisateur.findByIdAndDelete(utilisateur._id);
            throw error;
        }

    } catch (error) {
        console.error('Erreur inscription :', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Cette adresse email est déjà utilisée.'
            });
        }

        return res.status(500).json({
            message: 'Erreur lors de l’inscription.'
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, motDePasse } = req.body;

        if (!email || !motDePasse) {
            return res.status(400).json({
                message: 'Email et mot de passe obligatoires.'
            });
        }

        const utilisateur = await Utilisateur.findOne({
            email: email.trim().toLowerCase()
        });

        if (!utilisateur || !(await bcrypt.compare(
            motDePasse,
            utilisateur.motDePasse
        ))) {
            return res.status(401).json({
                message: 'Email ou mot de passe incorrect.'
            });
        }

        const token = jwt.sign(
            {
                id: utilisateur._id,
                role: utilisateur.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            message: 'Connexion réussie.',
            token,
            utilisateur: {
                id: utilisateur._id,
                nom: utilisateur.nom,
                email: utilisateur.email,
                role: utilisateur.role
            }
        });

    } catch (error) {
        console.error('Erreur connexion :', error);

        return res.status(500).json({
            message: 'Erreur lors de la connexion.'
        });
    }
};
