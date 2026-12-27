
import mongoose from 'mongoose';

import Consultation from '../models/Consultation.js';
import RendezVous from '../models/RendezVous.js';
import Patient from '../models/Patient.js';

const detailsRendezVous = {
    path: 'rendezVous',
    populate: [
        { path: 'medecin', select: 'nom specialite' },
        {
            path: 'patient',
            populate: {
                path: 'utilisateur',
                select: 'nom email'
            }
        }
    ]
};

// 1. Créer une consultation (Admin)
export const creerConsultation = async (req, res) => {
    try {
        const {
            rendezVous,
            diagnostic,
            traitement,
            observations,
            ordonnance
        } = req.body;

        if (!rendezVous || !diagnostic?.trim() || !traitement?.trim()) {
            return res.status(400).json({
                message: 'Veuillez remplir les champs obligatoires.'
            });
        }

        if (!mongoose.isValidObjectId(rendezVous)) {
            return res.status(400).json({
                message: 'Identifiant rendez-vous invalide.'
            });
        }

        const rendezVousExiste = await RendezVous.findById(rendezVous);

        if (!rendezVousExiste) {
            return res.status(404).json({
                message: 'Rendez-vous introuvable.'
            });
        }

        if (rendezVousExiste.statut !== 'Confirmé') {
            return res.status(400).json({
                message: 'Le rendez-vous doit être confirmé.'
            });
        }

        if (await Consultation.exists({ rendezVous })) {
            return res.status(409).json({
                message: 'Une consultation existe déjà.'
            });
        }

        const consultation = await Consultation.create({
            rendezVous,
            diagnostic,
            traitement,
            observations,
            ordonnance
        });

        rendezVousExiste.statut = 'Terminé';
        await rendezVousExiste.save();

        return res.status(201).json({
            message: 'Consultation créée.',
            consultation
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Une consultation existe déjà.'
            });
        }

        return res.status(500).json({
            message: 'Erreur de création.'
        });
    }
};

// 2. Toutes les consultations (Admin)
export const obtenirConsultations = async (req, res) => {
    try {
        const consultations = await Consultation.find()
            .populate(detailsRendezVous);

        return res.status(200).json({
            nombre: consultations.length,
            consultations
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de récupération.'
        });
    }
};

// 3. Consultation par ID (Admin)
export const obtenirConsultation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        const consultation = await Consultation.findById(id)
            .populate(detailsRendezVous);

        if (!consultation) {
            return res.status(404).json({
                message: 'Consultation introuvable.'
            });
        }

        return res.status(200).json(consultation);

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de récupération.'
        });
    }
};

// 4. Consultation du rendez-vous (Admin et patient concerné)
export const obtenirConsultationRendezVous = async (req, res) => {
    try {
        const { rendezVousId } = req.params;

        if (!mongoose.isValidObjectId(rendezVousId)) {
            return res.status(400).json({
                message: 'Identifiant rendez-vous invalide.'
            });
        }

        const rendezVous = await RendezVous.findById(rendezVousId);

        if (!rendezVous) {
            return res.status(404).json({
                message: 'Rendez-vous introuvable.'
            });
        }

        if (req.user.role === 'user') {
            const patient = await Patient.findOne({
                utilisateur: req.user.id
            });

            if (
                !patient ||
                rendezVous.patient.toString() !== patient._id.toString()
            ) {
                return res.status(403).json({
                    message: 'Accès interdit.'
                });
            }
        }

        const consultation = await Consultation.findOne({
            rendezVous: rendezVousId
        }).populate(detailsRendezVous);

        if (!consultation) {
            return res.status(404).json({
                message: 'Aucune consultation trouvée.'
            });
        }

        return res.status(200).json(consultation);

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de récupération.'
        });
    }
};

// 5. Toutes les consultations du patient connecté
export const obtenirMesConsultations = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            utilisateur: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: 'Profil patient introuvable.'
            });
        }

        const rendezVous = await RendezVous.find({
            patient: patient._id
        }).select('_id');

        const rendezVousIds = rendezVous.map(
            (rdv) => rdv._id
        );

        const consultations = await Consultation.find({
            rendezVous: { $in: rendezVousIds }
        })
            .populate(detailsRendezVous)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            nombre: consultations.length,
            consultations
        });

    } catch (error) {
        console.error('Erreur obtenirMesConsultations :', error);

        return res.status(500).json({
            message: 'Erreur de récupération de vos consultations.'
        });
    }
};

// 6. Modifier une consultation (Admin)
export const modifierConsultation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        const consultation = await Consultation.findById(id);

        if (!consultation) {
            return res.status(404).json({
                message: 'Consultation introuvable.'
            });
        }

        const champs = [
            'diagnostic',
            'traitement',
            'observations',
            'ordonnance'
        ];

        for (const champ of champs) {
            if (req.body[champ] !== undefined) {
                consultation[champ] = req.body[champ];
            }
        }

        await consultation.save();

        return res.status(200).json({
            message: 'Consultation modifiée.',
            consultation
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Données invalides.'
            });
        }

        return res.status(500).json({
            message: 'Erreur de modification.'
        });
    }
};

// 7. Supprimer une consultation (Admin)
export const supprimerConsultation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        const consultation = await Consultation.findByIdAndDelete(id);

        if (!consultation) {
            return res.status(404).json({
                message: 'Consultation introuvable.'
            });
        }

        await RendezVous.findByIdAndUpdate(
            consultation.rendezVous,
            { statut: 'Confirmé' }
        );

        return res.status(200).json({
            message: 'Consultation supprimée.'
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de suppression.'
        });
    }
};
