
import mongoose from 'mongoose';

import Utilisateur from '../models/Utilisateur.js';
import Patient from '../models/Patient.js';
import Medecin from '../models/Medecin.js';
import RendezVous from '../models/RendezVous.js';

// 1. Afficher tous les patients (Admin)
export const obtenirPatients = async (req, res) => {
    try {
        const patients = await Patient.find()
            .populate('utilisateur', 'nom email')
            .populate('medecins', 'nom specialite');

        return res.status(200).json({
            nombre: patients.length,
            patients
        });

    } catch (erreur) {
        return res.status(500).json({
            message: 'Erreur lors de la récupération des patients.'
        });
    }
};

// 2. Afficher un patient par ID (Admin)
export const obtenirPatient = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant patient invalide.'
            });
        }

        const patient = await Patient.findById(id)
            .populate('utilisateur', 'nom email')
            .populate('medecins', 'nom specialite');

        if (!patient) {
            return res.status(404).json({
                message: 'Patient introuvable.'
            });
        }

        return res.status(200).json(patient);

    } catch (erreur) {
        return res.status(500).json({
            message: 'Erreur lors de la récupération du patient.'
        });
    }
};

// 3. Consulter son propre profil (Patient)
export const obtenirMonProfil = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            utilisateur: req.user.id
        })
            .populate('utilisateur', 'nom email')
            .populate('medecins', 'nom specialite telephone');

        if (!patient) {
            return res.status(404).json({
                message: 'Profil patient introuvable.'
            });
        }

        return res.status(200).json(patient);

    } catch (erreur) {
        return res.status(500).json({
            message: 'Erreur lors de la récupération de votre profil.'
        });
    }
};

// 4. Modifier un patient (Admin)
export const modifierPatient = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant patient invalide.'
            });
        }

        const patient = await Patient.findById(id);

        if (!patient) {
            return res.status(404).json({
                message: 'Patient introuvable.'
            });
        }

        const utilisateur = await Utilisateur.findById(
            patient.utilisateur
        );

        if (!utilisateur) {
            return res.status(404).json({
                message: 'Compte utilisateur introuvable.'
            });
        }

        const {
            nom,
            email,
            dateNaissance,
            telephone,
            adresse
        } = req.body;

        await mettreAJourProfil(
            utilisateur,
            patient,
            { nom, email, dateNaissance, telephone, adresse }
        );

        return res.status(200).json({
            message: 'Patient modifié avec succès.',
            patient: await Patient.findById(id)
                .populate('utilisateur', 'nom email')
                .populate('medecins', 'nom specialite')
        });

    } catch (erreur) {
        if (erreur.status) {
            return res.status(erreur.status).json({
                message: erreur.message
            });
        }

        if (erreur.code === 11000) {
            return res.status(409).json({
                message: 'Cette adresse email est déjà utilisée.'
            });
        }

        return res.status(500).json({
            message: 'Erreur lors de la modification du patient.'
        });
    }
};

// Fonction commune de modification du profil
const mettreAJourProfil = async (
    utilisateur,
    patient,
    donnees
) => {
    const {
        nom,
        email,
        dateNaissance,
        telephone,
        adresse
    } = donnees;

    if (nom !== undefined) {
        if (typeof nom !== 'string' || !nom.trim()) {
            throw Object.assign(
                new Error('Le nom est obligatoire.'),
                { status: 400 }
            );
        }

        utilisateur.nom = nom.trim();
    }

    if (email !== undefined) {
        if (typeof email !== 'string' || !email.trim()) {
            throw Object.assign(
                new Error('Email invalide.'),
                { status: 400 }
            );
        }

        const emailNormalise = email.trim().toLowerCase();

        const emailExiste = await Utilisateur.findOne({
            email: emailNormalise,
            _id: { $ne: utilisateur._id }
        });

        if (emailExiste) {
            throw Object.assign(
                new Error('Cette adresse email est déjà utilisée.'),
                { status: 409 }
            );
        }

        utilisateur.email = emailNormalise;
    }

    if (dateNaissance !== undefined) {
        const date = new Date(dateNaissance);

        if (
            Number.isNaN(date.getTime()) ||
            date > new Date()
        ) {
            throw Object.assign(
                new Error('Date de naissance invalide.'),
                { status: 400 }
            );
        }

        patient.dateNaissance = date;
    }

    if (telephone !== undefined) {
        if (typeof telephone !== 'string' || !telephone.trim()) {
            throw Object.assign(
                new Error('Le téléphone est obligatoire.'),
                { status: 400 }
            );
        }

        patient.telephone = telephone.trim();
    }

    if (adresse !== undefined) {
        patient.adresse = typeof adresse === 'string'
            ? adresse.trim()
            : '';
    }

    await utilisateur.save();
    await patient.save();
};

// 5. Modifier son propre profil (Patient)
export const modifierMonProfil = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            utilisateur: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: 'Profil patient introuvable.'
            });
        }

        const utilisateur = await Utilisateur.findById(
            req.user.id
        );

        if (!utilisateur) {
            return res.status(404).json({
                message: 'Compte utilisateur introuvable.'
            });
        }

        const {
            nom,
            email,
            dateNaissance,
            telephone,
            adresse
        } = req.body;

        await mettreAJourProfil(
            utilisateur,
            patient,
            { nom, email, dateNaissance, telephone, adresse }
        );

        return res.status(200).json({
            message: 'Votre profil a été modifié avec succès.',
            patient: await Patient.findById(patient._id)
                .populate('utilisateur', 'nom email')
                .populate('medecins', 'nom specialite')
        });

    } catch (erreur) {
        if (erreur.status) {
            return res.status(erreur.status).json({
                message: erreur.message
            });
        }

        if (erreur.code === 11000) {
            return res.status(409).json({
                message: 'Cette adresse email est déjà utilisée.'
            });
        }

        return res.status(500).json({
            message: 'Erreur lors de la modification de votre profil.'
        });
    }
};

// 6. Supprimer un patient (Admin)
export const supprimerPatient = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant patient invalide.'
            });
        }

        const patient = await Patient.findById(id);

        if (!patient) {
            return res.status(404).json({
                message: 'Patient introuvable.'
            });
        }

        const rendezVousExiste = await RendezVous.exists({
            patient: patient._id
        });

        if (rendezVousExiste) {
            return res.status(409).json({
                message: 'Impossible de supprimer ce patient : des rendez-vous sont associés à son profil.'
            });
        }

        await Medecin.updateMany(
            { patients: patient._id },
            { $pull: { patients: patient._id } }
        );

        await Patient.findByIdAndDelete(patient._id);

        await Utilisateur.findByIdAndDelete(
            patient.utilisateur
        );

        return res.status(200).json({
            message: 'Patient supprimé avec succès.'
        });

    } catch (erreur) {
        return res.status(500).json({
            message: 'Erreur lors de la suppression du patient.'
        });
    }
};
