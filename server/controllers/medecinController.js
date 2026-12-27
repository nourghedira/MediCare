
import mongoose from 'mongoose';

import Medecin from '../models/Medecin.js';
import RendezVous from '../models/RendezVous.js';
import Patient from '../models/Patient.js';

export const creerMedecin = async (req, res) => {
    try {
        const { nom, specialite, telephone, adresseCabinet } = req.body;

        if (!nom || !specialite || !telephone) {
            return res.status(400).json({
                message: 'Veuillez remplir les champs obligatoires.'
            });
        }

        const medecin = await Medecin.create({
            nom,
            specialite,
            telephone,
            adresseCabinet
        });

        return res.status(201).json({
            message: 'Médecin créé avec succès.',
            medecin
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur lors de la création du médecin.'
        });
    }
};

export const obtenirMedecins = async (req, res) => {
    try {
        const filtre = {};

        if (req.query.specialite) {
            filtre.specialite = {
                $regex: req.query.specialite,
                $options: 'i'
            };
        }

        const medecins = await Medecin.find(filtre).select('-patients');

        return res.status(200).json({
            nombre: medecins.length,
            medecins
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur lors de la récupération des médecins.'
        });
    }
};

export const obtenirMedecin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant médecin invalide.'
            });
        }

        const medecin = await Medecin.findById(id).select('-patients');

        if (!medecin) {
            return res.status(404).json({
                message: 'Médecin introuvable.'
            });
        }

        return res.status(200).json(medecin);

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur lors de la récupération du médecin.'
        });
    }
};

export const modifierMedecin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant médecin invalide.'
            });
        }

        const medecin = await Medecin.findById(id);

        if (!medecin) {
            return res.status(404).json({
                message: 'Médecin introuvable.'
            });
        }

        for (const champ of [
            'nom',
            'specialite',
            'telephone',
            'adresseCabinet'
        ]) {
            if (req.body[champ] !== undefined) {
                medecin[champ] = req.body[champ];
            }
        }

        await medecin.save();

        return res.status(200).json({
            message: 'Médecin modifié avec succès.',
            medecin
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur lors de la modification du médecin.'
        });
    }
};

export const supprimerMedecin = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant médecin invalide.'
            });
        }

        const medecin = await Medecin.findById(id);

        if (!medecin) {
            return res.status(404).json({
                message: 'Médecin introuvable.'
            });
        }

        if (await RendezVous.exists({ medecin: id })) {
            return res.status(409).json({
                message: 'Impossible de supprimer un médecin associé à des rendez-vous.'
            });
        }

        await Patient.updateMany(
            { medecins: medecin._id },
            { $pull: { medecins: medecin._id } }
        );

        await Medecin.findByIdAndDelete(id);

        return res.status(200).json({
            message: 'Médecin supprimé avec succès.'
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur lors de la suppression du médecin.'
        });
    }
};
